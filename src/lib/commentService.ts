import { supabase } from '@/lib/supabase'
import { buildSafeStorageFilename } from '@/lib/formatters'
import type { CommentItem } from '@/types/portfolio'

export const fetchCommentsService = async (): Promise<CommentItem[]> => {
  const { data, error } = await supabase
    .from('comments')
    .select('*')
    .order('is_pinned', { ascending: false })
    .order('created_at', { ascending: false })

  if (error) throw error

  return (data as CommentItem[]) || []
}

export const likeCommentService = async (
  id: number,
  currentLikes: number
): Promise<number> => {
  const newLikes = (currentLikes || 0) + 1

  const { error } = await supabase
    .from('comments')
    .update({ likes: newLikes })
    .eq('id', id)

  if (error) throw error

  return newLikes
}

export const uploadCommentImageService = async (
  image: File
): Promise<string> => {
  const fileName = buildSafeStorageFilename('comment', image.name)

  const { error } = await supabase.storage
    .from('comments')
    .upload(fileName, image)

  if (error) throw error

  const { data } = supabase.storage
    .from('comments')
    .getPublicUrl(fileName)

  return data.publicUrl
}

export const createCommentService = async ({
  name,
  comment,
  imageUrl,
}: {
  name: string
  comment: string
  imageUrl: string | null
}): Promise<CommentItem> => {
  const { data, error } = await supabase
    .from('comments')
    .insert([
      {
        name,
        comment,
        image_url: imageUrl,
        likes: 0,
        replies: [],
        is_pinned: false,
      },
    ])
    .select()
    .single()

  if (error) throw error

  return data as CommentItem
}
