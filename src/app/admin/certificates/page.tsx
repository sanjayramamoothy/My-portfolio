"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Plus, Trash2, Pencil, X, Upload } from "lucide-react";
import Sidebar from "@/app/admin/Sidebar";
import { supabase } from "@/lib/supabase";
import {
  buildSafeStorageFilename,
  extractStoragePathFromPublicUrl,
  validateImageFile,
} from "@/lib/formatters";
import type { Certificate } from "@/types/portfolio";
import Swal from "sweetalert2";

export default function CertificatesPage() {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);

  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);

  const [title, setTitle] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const objectUrlRef = useRef<string | null>(null);

  const [saving, setSaving] = useState(false);

  const fetchCertificates = useCallback(async () => {
    const { data, error } = await supabase
      .from("certificates")
      .select("*")
      .order("created_at", { ascending: true });

    if (!error && data) {
      setCertificates(data as Certificate[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;

    const loadInitial = async () => {
      const { data, error } = await supabase
        .from("certificates")
        .select("*")
        .order("created_at", { ascending: true });

      if (!active) return;
      if (!error && data) {
        setCertificates(data as Certificate[]);
      }
      setLoading(false);
    };

    loadInitial();

    const channel = supabase
      .channel("certificates-realtime")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "certificates",
        },
        () => {
          fetchCertificates();
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, [fetchCertificates]);

  const resetForm = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setTitle("");
    setImage(null);
    setPreview("");
    setEditId(null);
  };

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      Swal.fire({
        title: "Invalid Image",
        text: validationError,
        icon: "warning",
        background: "#111",
        color: "#fff",
      });
      return;
    }

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
    }
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    setImage(file);
    setPreview(url);
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Swal.fire({
        title: "Validation Error",
        text: "Certificate title is required.",
        icon: "warning",
        background: "#111",
        color: "#fff",
      });
      return;
    }

    setSaving(true);

    let imageUrl: string | null = preview || null;

    if (image) {
      const fileName = buildSafeStorageFilename("certificate", image.name);

      const { error: uploadError } = await supabase.storage
        .from("certificates")
        .upload(fileName, image);

      if (uploadError) {
        setSaving(false);
        Swal.fire({
          title: "Upload Failed",
          text: uploadError.message,
          icon: "error",
          background: "#111",
          color: "#fff",
        });
        return;
      }

      const { data } = supabase.storage
        .from("certificates")
        .getPublicUrl(fileName);

      imageUrl = data.publicUrl;
    }

    if (editId) {
      const { error } = await supabase
        .from("certificates")
        .update({
          title: title.trim(),
          image_url: imageUrl,
        })
        .eq("id", editId);

      if (error) {
        setSaving(false);
        Swal.fire({
          title: "Update Failed",
          text: error.message,
          icon: "error",
          background: "#111",
          color: "#fff",
        });
        return;
      }
    } else {
      const { error } = await supabase.from("certificates").insert([
        {
          title: title.trim(),
          image_url: imageUrl,
        },
      ]);

      if (error) {
        setSaving(false);
        Swal.fire({
          title: "Save Failed",
          text: error.message,
          icon: "error",
          background: "#111",
          color: "#fff",
        });
        return;
      }
    }

    setSaving(false);
    setOpen(false);
    resetForm();
    fetchCertificates();
  };

  const handleDelete = async (item: Certificate) => {
    const result = await Swal.fire({
      title: "Delete Certificate?",
      text: "Deleted certificates cannot be recovered.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
      background: "#111",
      color: "#fff",
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#27272a",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    const { error } = await supabase
      .from("certificates")
      .delete()
      .eq("id", item.id);

    if (!error) {
      const storagePath = extractStoragePathFromPublicUrl(
        item.image_url,
        "certificates"
      );
      if (storagePath) {
        await supabase.storage.from("certificates").remove([storagePath]);
      }

      setCertificates((prev) => prev.filter((c) => c.id !== item.id));

      Swal.fire({
        title: "Deleted!",
        text: "Certificate removed successfully.",
        icon: "success",
        timer: 1800,
        showConfirmButton: false,
        background: "#111",
        color: "#fff",
      });
    } else {
      Swal.fire({
        title: "Failed",
        text: error.message || "Failed to delete certificate.",
        icon: "error",
        background: "#111",
        color: "#fff",
      });
    }
  };

  const handleEdit = (item: Certificate) => {
    resetForm();
    setTitle(item.title);
    setPreview(item.image_url || "");
    setEditId(item.id);
    setOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <Sidebar />

      {/* MAIN */}
      <main className="lg:ml-[250px] min-h-screen px-4 sm:px-6 lg:px-8 pt-[90px] lg:pt-6 pb-6">
        <div className="py-6 lg:py-8">
          {/* HEADER */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold">Certificates</h1>

              <p className="text-sm text-white/40 mt-1">
                Manage your certificates
              </p>
            </div>

            <button
              onClick={() => {
                resetForm();
                setOpen(true);
              }}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-white text-black hover:scale-[1.02] transition"
            >
              <Plus size={16} />
              Add Certificate
            </button>
          </div>

          {/* CONTENT */}
          {loading ? (
            <div className="text-white/50 text-sm">Loading certificates...</div>
          ) : certificates.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] h-[240px] flex items-center justify-center text-white/35">
              No certificates found
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5 pb-6">
              {certificates.map((item) => (
                <div
                  key={item.id}
                  className="border border-white/10 bg-white/[0.03] rounded-2xl p-4 hover:border-white/25 hover:-translate-y-1 transition-all duration-300 flex flex-col"
                >
                  {/* IMAGE */}
                  <div className="w-full h-[150px] rounded-xl overflow-hidden bg-white/[0.03] mb-4">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.title}
                        className="w-full h-full object-cover hover:scale-105 transition duration-500"
                      />
                    ) : (
                      <div className="w-full h-full bg-white/[0.03]" />
                    )}
                  </div>

                  {/* TITLE */}
                  <h2 className="font-semibold text-[15px] mb-3 line-clamp-2 min-h-[42px]">
                    {item.title}
                  </h2>

                  {/* DATE */}
                  <span className="text-[11px] text-white/30 mb-4">
                    {item.created_at
                      ? new Date(item.created_at).toLocaleDateString()
                      : "No Date"}
                  </span>

                  {/* ACTION */}
                  <div className="flex gap-2 mt-auto">
                    <button
                      onClick={() => handleEdit(item)}
                      className="flex-1 px-3 py-2 rounded-xl border border-white/10 hover:bg-white/10 transition flex items-center justify-center gap-2 text-sm"
                    >
                      <Pencil size={14} />
                      Edit
                    </button>

                    <button
                      aria-label={`Delete ${item.title}`}
                      onClick={() => handleDelete(item)}
                      className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 transition flex items-center justify-center text-red-300"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* MODAL */}
      {open && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center px-3 sm:px-4 py-4">
          <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-[#111] border border-white/10 p-5 sm:p-6 max-h-[92vh] overflow-y-auto">
            {/* HEADER */}
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg sm:text-xl font-semibold">
                {editId ? "Edit Certificate" : "Add Certificate"}
              </h2>

              <button
                aria-label="Close modal"
                onClick={() => {
                  setOpen(false);
                  resetForm();
                }}
                className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>

            {/* IMAGE */}
            <label className="border border-dashed border-white/10 rounded-2xl bg-[#0f0f0f] h-44 sm:h-52 flex flex-col items-center justify-center cursor-pointer overflow-hidden mb-4">
              {preview ? (
                <img
                  src={preview}
                  alt="Certificate preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <>
                  <Upload size={24} className="text-white/50 mb-2" />

                  <p className="text-sm text-white/60">
                    Upload Certificate Image
                  </p>
                </>
              )}

              <input
                type="file"
                hidden
                accept="image/*"
                onChange={handleImage}
              />
            </label>

            {/* TITLE */}
            <input
              placeholder="Certificate Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-[#0f0f0f] border border-white/10 outline-none mb-5 text-sm"
            />

            {/* BUTTON */}
            <div className="flex flex-col sm:flex-row justify-end gap-3">
              <button
                onClick={() => {
                  setOpen(false);
                  resetForm();
                }}
                className="w-full sm:w-auto px-4 py-3 rounded-xl border border-white/10 hover:bg-white/5"
              >
                Cancel
              </button>

              <button
                onClick={handleSave}
                disabled={saving}
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-white text-black font-medium disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
