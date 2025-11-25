// Post Types
import { User } from './auth';

export interface Post {
  id: string;
  user_id: string;
  user: User;
  content_text: string | null;
  content_image: string | null;
  visibility: 'public' | 'private';
  likes_count: number;
  comments_count: number;
  is_liked_by_me: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreatePostData {
  content_text?: string;
  content_image?: File;
  visibility?: 'public' | 'private';
}

export interface UpdatePostData {
  content_text?: string;
  visibility?: 'public' | 'private';
}

export interface FeedResponse {
  success: boolean;
  message: string;
  data: Post[];
  meta: {
    per_page: number;
    next_cursor: string | null;
    prev_cursor: string | null;
  };
}

export interface LikedUser {
  id: string;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
}
