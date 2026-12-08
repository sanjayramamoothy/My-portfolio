'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import {
  fetchCommentsService,
  createCommentService,
  likeCommentService,
  uploadCommentImageService,
} from '@/lib/commentService'
import type { CommentItem } from '@/types/portfolio'

export default function useComments() {
  const [comments, setComments] = useState<CommentItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    const loadInitial = async () => {
      try {
        const data = await fetchCommentsService()
        if (!active) return
        setComments(data)
        setError(null)
      } catch (err) {
        console.error('Failed to fetch comments:', err)
        if (active) setError('Failed to load comments.')
      }
    }

    loadInitial()

    const channel = supabase
      .channel('comments-live')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'comments',
        },
        async () => {
          try {
            const data = await fetchCommentsService()
            if (active) setComments(data)
          } catch (err) {
            console.error('Realtime comments refresh failed:', err)
          }
        }
      )
      .subscribe()

    return () => {
      active = false
      supabase.removeChannel(channel)
    }
  }, [])

  const addComment = async ({
    name,
    comment,
    image,
  }: {
    name: string
    comment: string
    image: File | null
  }): Promise<{ ok: boolean; error?: string }> => {
    if (!name.trim() || !comment.trim()) {
      return { ok: false, error: 'Please enter both your name and comment.' }
    }

    setLoading(true)
    setError(null)

    try {
      let imageUrl: string | null = null

      if (image) {
        imageUrl = await uploadCommentImageService(image)
      }

      const newComment = await createCommentService({
        name: name.trim(),
        comment: comment.trim(),
        imageUrl,
      })

      setComments((prev) => {
        if (prev.some((item) => item.id === newComment.id)) return prev
        const pinned = prev.filter((item) => item.is_pinned)
        const regular = prev.filter((item) => !item.is_pinned)
        return [...pinned, newComment, ...regular]
      })

      return { ok: true }
    } catch (err) {
      console.error('Failed to add comment:', err)
      const msg = 'Could not post your comment. Please try again.'
      setError(msg)
      return { ok: false, error: msg }
    } finally {
      setLoading(false)
    }
  }

  const likeComment = async (id: number, currentLikes: number) => {
    const liked = localStorage.getItem(`liked-${id}`)
    if (liked) return

    try {
      const newLikes = await likeCommentService(id, currentLikes)
      localStorage.setItem(`liked-${id}`, 'true')

      setComments((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, likes: newLikes } : item
        )
      )
    } catch (err) {
      console.error('Failed to like comment:', err)
    }
  }

  return {
    comments,
    loading,
    error,
    addComment,
    likeComment,
  }
}
