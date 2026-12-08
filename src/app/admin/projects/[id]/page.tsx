"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/lib/supabase";
import {
  buildSafeStorageFilename,
  extractStoragePathFromPublicUrl,
  formatListInput,
  getSafeHttpUrl,
  toList,
  validateImageFile,
} from "@/lib/formatters";
import type { Project } from "@/types/portfolio";
import Swal from "sweetalert2";

import {
  Code2,
  Layers,
  ArrowLeft,
  ExternalLink,
  Sparkles,
  GitBranch,
  ChevronLeft,
  ChevronRight,
  Upload,
  X,
} from "lucide-react";

interface ProjectEditForm {
  title: string;
  description: string;
  live_url: string;
  github_url: string;
  technologies: string;
  key_features: string;
  existingImages: string[];
}

function getGalleryUrls(project: Project): string[] {
  const urls = toList(project.image_urls);
  if (urls.length > 0) {
    return urls;
  }
  return project.image_url ? [project.image_url] : [];
}

function toEditForm(project: Project): ProjectEditForm {
  return {
    title: project.title || "",
    description: project.description || "",
    live_url: project.live_url || "",
    github_url: project.github_url || "",
    technologies: formatListInput(project.technologies),
    key_features: formatListInput(project.key_features),
    existingImages: getGalleryUrls(project),
  };
}

export default function ProjectDetailPage() {
  const params = useParams();
  const id =
    typeof params?.id === "string"
      ? params.id
      : Array.isArray(params?.id)
      ? params.id[0]
      : "";
  const router = useRouter();

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<ProjectEditForm>({
    title: "",
    description: "",
    live_url: "",
    github_url: "",
    technologies: "",
    key_features: "",
    existingImages: [],
  });
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [newPreviews, setNewPreviews] = useState<string[]>([]);
  const newPreviewsRef = useRef<string[]>([]);

  const [currentImage, setCurrentImage] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    newPreviewsRef.current = newPreviews;
  }, [newPreviews]);

  useEffect(() => {
    return () => {
      newPreviewsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  useEffect(() => {
    if (!id) return;
    let active = true;

    const loadProject = async () => {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("id", id)
        .single();

      if (!active) return;
      if (error || !data) {
        setNotFound(true);
        setProject(null);
      } else {
        const typed = data as Project;
        setProject(typed);
        setForm(toEditForm(typed));
        setNotFound(false);
      }
      setLoading(false);
    };

    loadProject();

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!previewOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreviewOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [previewOpen]);

  const clearNewImages = () => {
    newPreviews.forEach((url) => URL.revokeObjectURL(url));
    setNewFiles([]);
    setNewPreviews([]);
  };

  const handleAddImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;

    for (const file of files) {
      const err = validateImageFile(file);
      if (err) {
        Swal.fire({
          title: "Invalid Image",
          text: err,
          icon: "warning",
          background: "#101010",
          color: "#fff",
        });
        return;
      }
    }

    setNewFiles((prev) => [...prev, ...files]);
    setNewPreviews((prev) => [
      ...prev,
      ...files.map((f) => URL.createObjectURL(f)),
    ]);
  };

  const removeExistingImage = (index: number) => {
    setForm((prev) => ({
      ...prev,
      existingImages: prev.existingImages.filter((_, i) => i !== index),
    }));
  };

  const removeNewImage = (index: number) => {
    const targetUrl = newPreviews[index];
    if (targetUrl) URL.revokeObjectURL(targetUrl);
    setNewFiles((prev) => prev.filter((_, i) => i !== index));
    setNewPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleDelete = async () => {
    const result = await Swal.fire({
      title: "Delete project?",
      text: "Deleted projects cannot be recovered.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
      background: "#101010",
      color: "#fff",
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#27272a",
      reverseButtons: true,
    });

    if (!result.isConfirmed || !project) return;

    const { error } = await supabase.from("projects").delete().eq("id", id);

    if (!error) {
      const urlsToRemove = [
        ...toList(project.image_urls),
        ...(project.image_url ? [project.image_url] : []),
      ];
      const storagePaths = Array.from(
        new Set(
          urlsToRemove
            .map((url) => extractStoragePathFromPublicUrl(url, "projects"))
            .filter((p): p is string => Boolean(p))
        )
      );
      if (storagePaths.length > 0) {
        await supabase.storage.from("projects").remove(storagePaths);
      }

      await Swal.fire({
        title: "Deleted!",
        text: "Project deleted successfully.",
        icon: "success",
        timer: 1800,
        showConfirmButton: false,
        background: "#101010",
        color: "#fff",
      });

      router.push("/admin/projects");
    } else {
      Swal.fire({
        title: "Failed",
        text: error.message || "Failed to delete project.",
        icon: "error",
        background: "#101010",
        color: "#fff",
      });
    }
  };

  const handleUpdate = async () => {
    if (!project) return;
    if (!form.title.trim() || !form.description.trim()) {
      Swal.fire({
        title: "Validation Error",
        text: "Title and description are required.",
        icon: "warning",
        background: "#101010",
        color: "#fff",
      });
      return;
    }

    if (form.existingImages.length === 0 && newFiles.length === 0) {
      Swal.fire({
        title: "Validation Error",
        text: "Project must keep at least 1 image.",
        icon: "warning",
        background: "#101010",
        color: "#fff",
      });
      return;
    }

    setSaving(true);

    const uploadedUrls: string[] = [];
    for (const file of newFiles) {
      const fileName = buildSafeStorageFilename("project", file.name);
      const { error: uploadError } = await supabase.storage
        .from("projects")
        .upload(fileName, file);

      if (uploadError) {
        setSaving(false);
        Swal.fire({
          title: "Upload Failed",
          text: uploadError.message,
          icon: "error",
          background: "#101010",
          color: "#fff",
        });
        return;
      }

      const { data: urlData } = supabase.storage
        .from("projects")
        .getPublicUrl(fileName);
      uploadedUrls.push(urlData.publicUrl);
    }

    const finalImages = [...form.existingImages, ...uploadedUrls];

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      live_url: form.live_url.trim() || null,
      github_url: form.github_url.trim() || null,
      technologies: Array.isArray(project.technologies)
        ? toList(form.technologies)
        : form.technologies.trim(),
      key_features: Array.isArray(project.key_features)
        ? toList(form.key_features)
        : form.key_features.trim(),
      image_url: finalImages[0] || null,
      image_urls: finalImages,
    };

    const { data, error } = await supabase
      .from("projects")
      .update(payload)
      .eq("id", id)
      .select()
      .single();

    setSaving(false);

    if (!error && data) {
      const previousUrls = getGalleryUrls(project);
      const removedUrls = previousUrls.filter(
        (url) => !finalImages.includes(url)
      );
      const removedPaths = removedUrls
        .map((url) => extractStoragePathFromPublicUrl(url, "projects"))
        .filter((p): p is string => Boolean(p));

      if (removedPaths.length > 0) {
        await supabase.storage.from("projects").remove(removedPaths);
      }

      const updated = data as Project;
      setProject(updated);
      setForm(toEditForm(updated));
      clearNewImages();
      setCurrentImage(0);
      setEditMode(false);

      Swal.fire({
        title: "Saved",
        text: "Project updated successfully.",
        icon: "success",
        timer: 1800,
        showConfirmButton: false,
        background: "#101010",
        color: "#fff",
      });
    } else {
      Swal.fire({
        title: "Failed",
        text: error?.message || "Failed to update project.",
        icon: "error",
        background: "#101010",
        color: "#fff",
      });
    }
  };

  const handleCancelEdit = () => {
    if (project) {
      setForm(toEditForm(project));
    }
    clearNewImages();
    setEditMode(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center text-white/60 text-sm">
        Loading...
      </div>
    );
  }

  if (notFound || !project) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center gap-4 text-white px-4">
        <p className="text-lg font-semibold">Project not found</p>
        <button
          onClick={() => router.push("/admin/projects")}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 hover:bg-white/5 text-sm"
        >
          <ArrowLeft size={14} />
          Back to Projects
        </button>
      </div>
    );
  }

  const tech = toList(editMode ? form.technologies : project.technologies);
  const features = toList(editMode ? form.key_features : project.key_features);
  const galleryImages = getGalleryUrls(project);

  const safeLiveUrl = getSafeHttpUrl(project.live_url);
  const safeGithubUrl = getSafeHttpUrl(project.github_url);

  const nextImage = () => {
    if (currentImage < galleryImages.length - 1) {
      setCurrentImage((prev) => prev + 1);
    }
  };

  const prevImage = () => {
    if (currentImage > 0) {
      setCurrentImage((prev) => prev - 1);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white px-4 sm:px-6 md:px-8 lg:px-12 py-5 md:py-8">
      {/* LIGHTBOX */}
      <AnimatePresence>
        {previewOpen && galleryImages[currentImage] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewOpen(false)}
            className="fixed inset-0 z-[999] bg-black/95 backdrop-blur-md flex items-center justify-center px-4"
          >
            <button
              aria-label="Close preview"
              onClick={() => setPreviewOpen(false)}
              className="absolute top-4 right-4 md:top-6 md:right-6 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
            >
              <X size={18} />
            </button>

            {currentImage > 0 && (
              <button
                aria-label="Previous image"
                onClick={(e) => {
                  e.stopPropagation();
                  prevImage();
                }}
                className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
              >
                <ChevronLeft size={18} />
              </button>
            )}

            <motion.img
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              src={galleryImages[currentImage]}
              alt={`${project.title} preview ${currentImage + 1}`}
              className="max-w-[92vw] max-h-[78vh] rounded-2xl object-contain"
            />

            {currentImage < galleryImages.length - 1 && (
              <button
                aria-label="Next image"
                onClick={(e) => {
                  e.stopPropagation();
                  nextImage();
                }}
                className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
              >
                <ChevronRight size={18} />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* BACK */}
      <motion.button
        initial={{ opacity: 0, x: -15 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4 }}
        onClick={() => router.back()}
        className="inline-flex items-center gap-2 text-sm text-white/50 hover:text-white transition mb-6"
      >
        <ArrowLeft size={14} />
        Back
      </motion.button>

      {/* MAIN GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_0.92fr] gap-8 xl:gap-10 items-start">
        {/* LEFT */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full"
        >
          {editMode ? (
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="text-2xl md:text-4xl font-bold bg-transparent border-b border-white/15 w-full outline-none mb-3"
            />
          ) : (
            <h1 className="text-[28px] sm:text-[34px] md:text-[42px] font-bold leading-tight tracking-tight mb-3">
              {project.title}
            </h1>
          )}

          <div className="w-16 h-[2px] rounded-full bg-white/20 mb-5" />

          {editMode ? (
            <textarea
              value={form.description}
              onChange={(e) =>
                setForm({
                  ...form,
                  description: e.target.value,
                })
              }
              className="w-full min-h-[120px] bg-[#111] border border-white/10 rounded-2xl p-4 text-sm outline-none mb-6"
            />
          ) : (
            <p className="text-sm md:text-[13px] leading-7 text-white/60 text-justify mb-6">
              {project.description}
            </p>
          )}

          {/* STATS */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <motion.div
              whileHover={{ y: -2 }}
              className="bg-[#101010] border border-white/10 rounded-2xl px-4 py-4 flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center shrink-0">
                <Code2 size={16} />
              </div>

              <div>
                <p className="text-lg font-semibold">{tech.length}</p>
                <p className="text-[11px] text-white/40">Total Technology</p>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ y: -2 }}
              className="bg-[#101010] border border-white/10 rounded-2xl px-4 py-4 flex items-center gap-3"
            >
              <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center shrink-0">
                <Layers size={16} />
              </div>

              <div>
                <p className="text-lg font-semibold">{features.length}</p>
                <p className="text-[11px] text-white/40">Main Features</p>
              </div>
            </motion.div>
          </div>

          {/* BUTTONS */}
          <div className="flex flex-col sm:flex-row flex-wrap gap-3 mb-8">
            {editMode ? (
              <input
                value={form.live_url}
                onChange={(e) =>
                  setForm({
                    ...form,
                    live_url: e.target.value,
                  })
                }
                placeholder="Live App URL"
                className="bg-[#111] border border-white/10 rounded-xl px-4 py-3 w-full sm:w-[260px] outline-none text-sm"
              />
            ) : safeLiveUrl ? (
              <a
                href={safeLiveUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open live app for ${project.title}`}
                title="Open live app"
                className="flex items-center justify-center sm:justify-start gap-2 px-4 py-3 rounded-xl bg-[#101010] border border-white/10 hover:bg-white/5 transition"
              >
                <ExternalLink size={15} />
                <span className="text-sm">Live App</span>
              </a>
            ) : (
              <div className="flex items-center justify-center sm:justify-start gap-2 px-4 py-3 rounded-xl bg-[#101010] border border-white/10 text-white/45">
                <ExternalLink size={15} />
                <span className="text-sm">No Link</span>
              </div>
            )}

            {editMode ? (
              <input
                value={form.github_url}
                onChange={(e) =>
                  setForm({
                    ...form,
                    github_url: e.target.value,
                  })
                }
                placeholder="GitHub URL"
                className="bg-[#111] border border-white/10 rounded-xl px-4 py-3 w-full sm:w-[260px] outline-none text-sm"
              />
            ) : safeGithubUrl ? (
              <a
                href={safeGithubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center sm:justify-start gap-2 px-4 py-3 rounded-xl bg-[#101010] border border-white/10 hover:bg-white/5 transition"
              >
                <GitBranch size={15} />
                <span className="text-sm">Github</span>
              </a>
            ) : (
              <div className="flex items-center justify-center sm:justify-start gap-2 px-4 py-3 rounded-xl bg-[#101010] border border-white/10 text-white/45">
                <GitBranch size={15} />
                <span className="text-sm">No Link</span>
              </div>
            )}
          </div>

          {/* TECH STACK */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Code2 size={15} className="text-white/70" />
              <p className="text-sm font-semibold">Technologies Used</p>
            </div>

            {editMode ? (
              <input
                value={form.technologies}
                onChange={(e) =>
                  setForm({
                    ...form,
                    technologies: e.target.value,
                  })
                }
                placeholder="Comma-separated technologies"
                className="w-full bg-[#111] border border-white/10 rounded-xl px-4 py-3 outline-none"
              />
            ) : tech.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {tech.map((t, i) => (
                  <span
                    key={i}
                    className="px-3 py-2 rounded-xl bg-[#101010] border border-white/10 text-[11px] text-white/75"
                  >
                    {t}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-white/40">No technologies listed.</p>
            )}
          </div>
        </motion.div>

        {/* RIGHT */}
        <motion.div
          initial={{ opacity: 0, x: 25 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
          className="w-full"
        >
          {/* GALLERY / EDIT IMAGES */}
          {editMode ? (
            <div className="mb-6 xl:max-w-[520px] xl:ml-auto bg-[#101010] border border-white/10 rounded-3xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">Project Images</p>
                <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 cursor-pointer text-xs">
                  <Upload size={14} />
                  Add Images
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    hidden
                    onChange={handleAddImages}
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {form.existingImages.map((url, idx) => (
                  <div
                    key={`existing-${idx}`}
                    className="relative rounded-2xl overflow-hidden border border-white/10"
                  >
                    <img
                      src={url}
                      alt={`Existing image ${idx + 1}`}
                      className="w-full h-24 object-cover"
                    />
                    <button
                      type="button"
                      aria-label={`Remove existing image ${idx + 1}`}
                      onClick={() => removeExistingImage(idx)}
                      className="absolute top-2 right-2 bg-black/75 hover:bg-black rounded-full p-1.5"
                    >
                      <X size={10} />
                    </button>
                  </div>
                ))}

                {newPreviews.map((url, idx) => (
                  <div
                    key={`new-${idx}`}
                    className="relative rounded-2xl overflow-hidden border border-emerald-500/40"
                  >
                    <img
                      src={url}
                      alt={`New image ${idx + 1}`}
                      className="w-full h-24 object-cover"
                    />
                    <button
                      type="button"
                      aria-label={`Remove new image ${idx + 1}`}
                      onClick={() => removeNewImage(idx)}
                      className="absolute top-2 right-2 bg-black/75 hover:bg-black rounded-full p-1.5"
                    >
                      <X size={10} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            galleryImages.length > 0 && (
              <div className="mb-6 xl:max-w-[520px] xl:ml-auto">
                <div className="relative rounded-[28px] overflow-hidden border border-white/10 bg-[#101010] shadow-[0_0_40px_rgba(255,255,255,0.03)]">
                  <motion.img
                    key={currentImage}
                    initial={{
                      opacity: 0.5,
                      scale: 1.02,
                    }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                    }}
                    transition={{
                      duration: 0.35,
                    }}
                    src={galleryImages[currentImage]}
                    alt={`${project.title} image ${currentImage + 1}`}
                    onClick={() => setPreviewOpen(true)}
                    className="w-full h-[200px] sm:h-[240px] md:h-[270px] xl:h-[280px] 2xl:h-[300px] object-cover cursor-pointer"
                  />

                  {currentImage > 0 && (
                    <button
                      aria-label="Previous image"
                      onClick={prevImage}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 backdrop-blur-md flex items-center justify-center"
                    >
                      <ChevronLeft size={17} />
                    </button>
                  )}

                  {currentImage < galleryImages.length - 1 && (
                    <button
                      aria-label="Next image"
                      onClick={nextImage}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 backdrop-blur-md flex items-center justify-center"
                    >
                      <ChevronRight size={17} />
                    </button>
                  )}
                </div>

                {galleryImages.length > 1 && (
                  <div className="flex justify-center gap-2 mt-4">
                    {galleryImages.map((_, i) => (
                      <button
                        key={i}
                        aria-label={`View image ${i + 1}`}
                        onClick={() => setCurrentImage(i)}
                        className={`transition-all rounded-full ${
                          currentImage === i
                            ? "w-7 h-2 bg-white"
                            : "w-2 h-2 bg-white/30"
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            )
          )}

          {/* FEATURES */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-[#101010] border border-white/10 rounded-3xl p-5 md:p-6 xl:max-w-[520px] xl:ml-auto"
          >
            <div className="flex items-center gap-2 mb-4">
              <Sparkles size={15} className="text-white/70" />
              <p className="text-sm font-semibold">Key Features</p>
            </div>

            {editMode ? (
              <textarea
                value={form.key_features}
                onChange={(e) =>
                  setForm({
                    ...form,
                    key_features: e.target.value,
                  })
                }
                placeholder="Comma-separated key features"
                className="w-full min-h-[160px] bg-[#0f0f0f] border border-white/10 rounded-xl p-4 outline-none"
              />
            ) : features.length > 0 ? (
              <ul className="space-y-3 text-sm text-white/65 leading-6">
                {features.map((f, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="text-white/35 mt-[2px]">•</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-white/40">No key features listed.</p>
            )}
          </motion.div>
        </motion.div>
      </div>

      {/* ACTIONS */}
      <div className="flex flex-col sm:flex-row justify-end gap-3 mt-10">
        {editMode ? (
          <>
            <button
              onClick={handleUpdate}
              disabled={saving}
              className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-white text-black font-medium hover:opacity-90 transition disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save"}
            </button>

            <button
              onClick={handleCancelEdit}
              disabled={saving}
              className="w-full sm:w-auto px-5 py-3 rounded-2xl border border-white/10 hover:bg-white/5 transition"
            >
              Cancel
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => setEditMode(true)}
              className="w-full sm:w-auto px-5 py-3 rounded-2xl border border-white/10 hover:bg-white/5 transition"
            >
              Edit
            </button>

            <button
              onClick={handleDelete}
              className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-red-500 hover:bg-red-600 transition"
            >
              Delete
            </button>
          </>
        )}
      </div>
    </div>
  );
}
