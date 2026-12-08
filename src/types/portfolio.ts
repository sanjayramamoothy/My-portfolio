export interface Project {
  id: string;
  title: string;
  description: string;
  live_url: string | null;
  github_url: string | null;
  technologies: string[] | string | null;
  key_features: string[] | string | null;
  image_url: string | null;
  image_urls: string[] | string | null;
  display_order?: number | null;
  created_at: string;
  updated_at?: string | null;
}

export interface Certificate {
  id: number;
  title: string;
  image_url: string | null;
  created_at: string;
}

export interface TechStack {
  id: number;
  name: string;
  logo_url: string | null;
  created_at: string;
}

export interface CommentReply {
  username: string;
  message: string;
  created_at: string;
}

export interface CommentItem {
  id: number;
  name: string | null;
  comment: string | null;
  image_url: string | null;
  likes: number | null;
  is_pinned: boolean | null;
  replies: CommentReply[] | null;
  created_at: string;
  liked_by_admin: boolean | null;
}
