// Comment Types
import { User } from './auth';

export interface Comment {
  id: string;
  user_id: string;
  post_id: string;
  parent_id: string | null;
  user: User;
  comment_text: string;
  likes_count: number;
  replies_count: number;
  replies?: Comment[];
  is_reply: boolean;
  is_liked_by_me?: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateCommentData {
  comment_text: string;
}

export interface CommentsResponse {
  success: boolean;
  message: string;
  data: Comment[];
}
