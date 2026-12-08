"use client";

import { useCallback, useEffect, useState } from "react";
import Sidebar from "@/app/admin/Sidebar";
import { supabase } from "@/lib/supabase";
import type { CommentItem } from "@/types/portfolio";
import Swal from "sweetalert2";
import {
  Trash2,
  Pin,
  Heart,
  MessageSquare,
  RefreshCcw,
  Send,
} from "lucide-react";

export default function AdminCommentsPage() {
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [replyText, setReplyText] = useState<Record<number, string>>({});

  const fetchComments = useCallback(async (showSpinner = false) => {
    if (showSpinner) setLoading(true);

    const { data, error } = await supabase
      .from("comments")
      .select("*")
      .order("is_pinned", { ascending: false })
      .order("created_at", { ascending: false });

    if (!error && data) {
      setComments(data as CommentItem[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;

    const loadInitial = async () => {
      const { data, error } = await supabase
        .from("comments")
        .select("*")
        .order("is_pinned", { ascending: false })
        .order("created_at", { ascending: false });

      if (!active) return;
      if (!error && data) {
        setComments(data as CommentItem[]);
      }
      setLoading(false);
    };

    loadInitial();

    const channel = supabase
      .channel("comments-realtime")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "comments",
        },
        () => {
          fetchComments(false);
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [fetchComments]);

  const deleteComment = async (id: number) => {
    const result = await Swal.fire({
      title: "Delete Comment?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
      background: "#0f0f0f",
      color: "#fff",
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#27272a",
    });

    if (!result.isConfirmed) return;

    const { error } = await supabase.from("comments").delete().eq("id", id);

    if (error) {
      Swal.fire({
        title: "Failed",
        text: error.message || "Could not delete comment.",
        icon: "error",
        background: "#0f0f0f",
        color: "#fff",
      });
      return;
    }

    setComments((prev) => prev.filter((item) => item.id !== id));

    Swal.fire({
      title: "Deleted",
      text: "Comment removed successfully",
      icon: "success",
      timer: 1600,
      showConfirmButton: false,
      background: "#0f0f0f",
      color: "#fff",
    });
  };

  const togglePin = async (id: number, current: boolean | null) => {
    const newValue = !current;

    const { error } = await supabase
      .from("comments")
      .update({
        is_pinned: newValue,
      })
      .eq("id", id);

    if (error) {
      Swal.fire({
        title: "Failed",
        text: error.message || "Could not update pin state.",
        icon: "error",
        background: "#0f0f0f",
        color: "#fff",
      });
      return;
    }

    setComments((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              is_pinned: newValue,
            }
          : item
      )
    );
  };

  const addLike = async (
    id: number,
    likes: number | null,
    liked: boolean | null
  ) => {
    const newLiked = !liked;

    const newLikes = newLiked
      ? (likes || 0) + 1
      : Math.max((likes || 1) - 1, 0);

    const { error } = await supabase
      .from("comments")
      .update({
        likes: newLikes,
        liked_by_admin: newLiked,
      })
      .eq("id", id);

    if (error) {
      Swal.fire({
        title: "Failed",
        text: error.message || "Could not update like.",
        icon: "error",
        background: "#0f0f0f",
        color: "#fff",
      });
      return;
    }

    setComments((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              likes: newLikes,
              liked_by_admin: newLiked,
            }
          : item
      )
    );
  };

  const sendReply = async (commentId: number) => {
    const text = replyText[commentId];

    if (!text?.trim()) return;

    const target = comments.find((x) => x.id === commentId);
    const oldReplies = Array.isArray(target?.replies) ? target.replies : [];

    const newReply = {
      username: "Admin",
      message: text.trim(),
      created_at: new Date().toISOString(),
    };

    const updatedReplies = [...oldReplies, newReply];

    const { error } = await supabase
      .from("comments")
      .update({
        replies: updatedReplies,
      })
      .eq("id", commentId);

    if (error) {
      Swal.fire({
        title: "Failed",
        text: error.message || "Could not send reply.",
        icon: "error",
        background: "#0f0f0f",
        color: "#fff",
      });
      return;
    }

    setComments((prev) =>
      prev.map((item) =>
        item.id === commentId
          ? {
              ...item,
              replies: updatedReplies,
            }
          : item
      )
    );

    setReplyText((prev) => ({
      ...prev,
      [commentId]: "",
    }));
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <Sidebar />

      <main className="lg:ml-[250px] min-h-screen px-4 sm:px-6 lg:px-8 pt-[90px] lg:pt-8 pb-8">
        <div className="max-w-[1250px] mx-auto">
          {/* HEADER */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">Comments</h1>

              <p className="text-sm text-white/40 mt-1">
                Manage portfolio comments
              </p>
            </div>

            <button
              onClick={() => fetchComments(true)}
              className="h-11 px-5 rounded-2xl border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] transition flex items-center justify-center gap-2 text-sm w-full sm:w-fit"
            >
              <RefreshCcw size={14} />
              Refresh
            </button>
          </div>

          {/* CONTENT */}
          <div className="space-y-4">
            {loading ? (
              <div className="rounded-3xl border border-white/10 bg-white/[0.03] py-20 text-center text-white/40">
                Loading comments...
              </div>
            ) : comments.length === 0 ? (
              <div className="rounded-3xl border border-white/10 bg-white/[0.03] py-20 flex flex-col items-center gap-3 text-white/40">
                <MessageSquare size={28} />
                No comments yet
              </div>
            ) : (
              comments.map((comment) => (
                <div
                  key={comment.id}
                  className="rounded-3xl border border-white/10 bg-white/[0.03] p-4 sm:p-5 hover:border-white/20 transition"
                >
                  <div className="flex flex-col gap-5">
                    {/* TOP */}
                    <div className="flex flex-col xl:flex-row gap-5">
                      {/* LEFT */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-3">
                          <p className="font-medium text-[14px] break-all">
                            {comment.name || "Visitor"}
                          </p>

                          {comment.is_pinned && (
                            <span className="text-[9px] px-2 py-[3px] rounded-full bg-yellow-500/15 text-yellow-300 border border-yellow-500/20">
                              PINNED
                            </span>
                          )}

                          {comment.liked_by_admin && (
                            <span className="text-[9px] px-2 py-[3px] rounded-full bg-pink-500/15 text-pink-300 border border-pink-500/20">
                              LIKED
                            </span>
                          )}
                        </div>

                        <p className="text-[13px] text-white/60 leading-6 mb-3 break-words">
                          {comment.comment}
                        </p>

                        {comment.image_url && (
                          <img
                            src={comment.image_url}
                            alt={`Attachment from ${comment.name || "visitor"}`}
                            className="rounded-2xl border border-white/10 w-full max-w-full sm:max-w-[260px] object-cover mb-4"
                          />
                        )}

                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-white/35">
                          <span>{comment.likes || 0} likes</span>

                          <span>
                            {new Date(comment.created_at).toLocaleDateString()}
                          </span>
                        </div>

                        {Array.isArray(comment.replies) &&
                          comment.replies.length > 0 && (
                            <div className="mt-4 space-y-2 border-l border-white/10 pl-3">
                              {comment.replies.map((reply, idx) => (
                                <div
                                  key={idx}
                                  className="rounded-xl bg-white/[0.03] border border-white/10 px-3 py-2"
                                >
                                  <div className="flex items-center gap-2 text-[11px] mb-1">
                                    <span className="font-semibold text-white/85">
                                      {reply.username || "Admin"}
                                    </span>
                                    {reply.created_at && (
                                      <span className="text-white/30">
                                        {new Date(
                                          reply.created_at
                                        ).toLocaleDateString()}
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[12px] text-white/60 break-words">
                                    {reply.message}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}
                      </div>

                      {/* ACTION */}
                      <div className="flex xl:flex-col flex-row gap-2 shrink-0">
                        <button
                          aria-label="Toggle admin like"
                          onClick={() =>
                            addLike(
                              comment.id,
                              comment.likes,
                              comment.liked_by_admin
                            )
                          }
                          className={`w-11 h-11 rounded-2xl border flex items-center justify-center transition ${
                            comment.liked_by_admin
                              ? "bg-pink-500/20 border-pink-500/30 text-pink-300"
                              : "bg-white/5 border-white/10 hover:bg-white/10"
                          }`}
                        >
                          <Heart
                            size={15}
                            fill={
                              comment.liked_by_admin ? "currentColor" : "none"
                            }
                          />
                        </button>

                        <button
                          aria-label="Toggle pin"
                          onClick={() =>
                            togglePin(comment.id, comment.is_pinned)
                          }
                          className={`w-11 h-11 rounded-2xl border flex items-center justify-center transition ${
                            comment.is_pinned
                              ? "bg-yellow-500/20 border-yellow-500/30 text-yellow-300"
                              : "bg-white/5 border-white/10 hover:bg-white/10"
                          }`}
                        >
                          <Pin size={15} />
                        </button>

                        <button
                          aria-label="Delete comment"
                          onClick={() => deleteComment(comment.id)}
                          className="w-11 h-11 rounded-2xl bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 transition flex items-center justify-center text-red-300"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>

                    {/* REPLY */}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        sendReply(comment.id);
                      }}
                      className="border-t border-white/5 pt-4"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          value={replyText[comment.id] || ""}
                          onChange={(e) =>
                            setReplyText((prev) => ({
                              ...prev,
                              [comment.id]: e.target.value,
                            }))
                          }
                          placeholder="Reply as Admin..."
                          className="flex-1 h-11 px-4 rounded-2xl bg-black/20 border border-white/10 outline-none text-sm"
                        />

                        <button
                          type="submit"
                          aria-label="Send reply"
                          className="h-11 min-w-[54px] px-4 rounded-2xl bg-white text-black hover:opacity-90 transition flex items-center justify-center"
                        >
                          <Send size={15} />
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
