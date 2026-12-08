'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence, Variants } from 'framer-motion'
import { Heart, Pin } from 'lucide-react'
import useComments from '@/hooks/useComments'

const smoothEase: [number, number, number, number] = [0.22, 1, 0.36, 1]

const containerVariants: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.06,
    },
  },
}

const itemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 20,
  },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: smoothEase,
    },
  },
}

export default function CommentsSection() {
  const { comments, loading, error, addComment, likeComment } = useComments()

  const [name, setName] = useState('')
  const [comment, setComment] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [likedIds, setLikedIds] = useState<Record<number, boolean>>({})

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const next: Record<number, boolean> = {}
      comments.forEach((item) => {
        if (localStorage.getItem(`liked-${item.id}`) === 'true') {
          next[item.id] = true
        }
      })
      setLikedIds(next)
    })
    return () => cancelAnimationFrame(raf)
  }, [comments])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)

    if (!name.trim() || !comment.trim()) {
      setFormError('Please enter both your name and comment.')
      return
    }

    const res = await addComment({
      name,
      comment,
      image: null,
    })

    if (res.ok) {
      setName('')
      setComment('')
    } else if (res.error) {
      setFormError(res.error)
    }
  }

  const handleLike = async (id: number, currentLikes: number | null) => {
    if (likedIds[id]) return
    await likeComment(id, currentLikes || 0)
    if (localStorage.getItem(`liked-${id}`) === 'true') {
      setLikedIds((prev) => ({ ...prev, [id]: true }))
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      whileInView={{ opacity: 1, x: 0 }}
      transition={{
        duration: 0.8,
        ease: smoothEase,
      }}
      viewport={{ once: true, amount: 0.15 }}
      className="rounded-[28px] md:rounded-[34px] border border-white/10 bg-white/5 backdrop-blur-xl p-5 md:p-8 h-full"
    >
      {/* HEADER */}
      <div className="mb-5 md:mb-6">
        <h3 className="text-xl md:text-2xl font-semibold mb-1">Comments</h3>

        <p className="text-xs md:text-sm text-white/40">
          Leave your thoughts here
        </p>
      </div>

      {/* FORM */}
      <motion.form
        onSubmit={handleSubmit}
        variants={containerVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
        className="space-y-3 md:space-y-4 mb-5 md:mb-6"
        noValidate
      >
        <motion.input
          variants={itemVariants}
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            if (formError) setFormError(null)
          }}
          placeholder="Your Name"
          aria-label="Your Name"
          className="w-full rounded-2xl border border-white/15 bg-black/20 px-4 py-3 md:py-4 outline-none focus:border-white"
        />

        <motion.textarea
          variants={itemVariants}
          rows={4}
          value={comment}
          onChange={(e) => {
            setComment(e.target.value)
            if (formError) setFormError(null)
          }}
          placeholder="Your Comment"
          aria-label="Your Comment"
          className="w-full rounded-2xl border border-white/15 bg-black/20 px-4 py-3 md:py-4 outline-none resize-none focus:border-white"
        />

        {(formError || error) && (
          <p className="text-xs text-red-300 px-1">{formError || error}</p>
        )}

        <motion.button
          type="submit"
          variants={itemVariants}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          disabled={loading}
          className="w-full rounded-2xl py-3 md:py-4 bg-white/10 hover:bg-white/15 border border-white/10 transition-all disabled:opacity-60"
        >
          {loading ? 'Posting...' : 'Post Comment'}
        </motion.button>
      </motion.form>

      {/* COMMENTS LIST */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
        className="rounded-[24px] md:rounded-[28px] border border-white/10 bg-black/20 p-3 h-[320px] md:h-[420px] overflow-y-auto custom-scroll"
      >
        <div className="space-y-3">
          {comments.length === 0 ? (
            <div className="py-12 text-center text-xs text-white/35">
              No comments yet. Be the first to leave one!
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {comments.map((item) => {
                const hasLiked = Boolean(likedIds[item.id])
                return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{
                      opacity: 0,
                      y: 18,
                      scale: 0.96,
                      filter: 'blur(6px)',
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      filter: 'blur(0px)',
                    }}
                    exit={{
                      opacity: 0,
                      y: -10,
                      scale: 0.96,
                    }}
                    transition={{
                      duration: 0.55,
                      ease: smoothEase,
                      layout: {
                        duration: 0.45,
                        ease: smoothEase,
                      },
                    }}
                    className={`rounded-[20px] md:rounded-[24px] border p-3 md:p-4 ${
                      item.is_pinned
                        ? 'border-purple-500/30 bg-purple-500/5'
                        : 'border-white/10 bg-white/[0.03]'
                    }`}
                  >
                    <div className="flex gap-3">
                      <div className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-white/10 flex items-center justify-center text-xs font-semibold shrink-0">
                        {item.name?.charAt(0) || 'U'}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <p className="text-sm font-medium">{item.name}</p>

                          {item.is_pinned && (
                            <div className="flex items-center gap-1 px-2 py-[3px] rounded-full bg-purple-500/15 border border-purple-500/20 text-[10px] text-purple-300">
                              <Pin size={10} />
                              PINNED
                            </div>
                          )}

                          {item.liked_by_admin && (
                            <div className="flex items-center gap-1 px-2 py-[3px] rounded-full bg-pink-500/15 border border-pink-500/20 text-[10px] text-pink-300">
                              <Heart size={10} fill="currentColor" />
                              ADMIN
                            </div>
                          )}
                        </div>

                        <p className="text-[12px] md:text-[13px] text-white/55 break-words">
                          {item.comment}
                        </p>

                        {Array.isArray(item.replies) && item.replies.length > 0 && (
                          <div className="mt-2.5 space-y-1.5 border-l border-white/10 pl-3">
                            {item.replies.map((reply, rIdx) => (
                              <div
                                key={rIdx}
                                className="rounded-xl bg-white/[0.03] border border-white/10 px-2.5 py-1.5"
                              >
                                <p className="text-[11px] font-semibold text-white/80">
                                  {reply.username || 'Admin'}
                                </p>
                                <p className="text-[11px] text-white/55 break-words">
                                  {reply.message}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        aria-label={`Like comment by ${item.name || 'visitor'}`}
                        onClick={() => handleLike(item.id, item.likes)}
                        className={`flex items-center gap-1 text-[11px] transition-colors self-start ${
                          hasLiked
                            ? 'text-pink-400'
                            : 'text-white/40 hover:text-white'
                        }`}
                      >
                        <Heart
                          size={13}
                          fill={hasLiked ? 'currentColor' : 'none'}
                        />
                        {item.likes || 0}
                      </button>
                    </div>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}
