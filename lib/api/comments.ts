// Comments API Functions
import apiClient from './client';
import { Comment, CreateCommentData, CommentsResponse, ApiResponse } from '@/types';

export const commentsApi = {
  // Get comments for a post
  getComments: async (postId: string): Promise<Comment[]> => {
    const response = await apiClient.get<CommentsResponse>(`/posts/${postId}/comments`);
    return response.data.data;
  },

  // Create comment on post
  createComment: async (postId: string, data: CreateCommentData): Promise<Comment> => {
    const response = await apiClient.post<ApiResponse<Comment>>(
      `/posts/${postId}/comments`,
      data
    );
    return response.data.data;
  },

  // Create reply to comment
  createReply: async (commentId: string, data: CreateCommentData): Promise<Comment> => {
    const response = await apiClient.post<ApiResponse<Comment>>(
      `/comments/${commentId}/replies`,
      data
    );
    return response.data.data;
  },

  // Delete comment
  deleteComment: async (id: string): Promise<void> => {
    await apiClient.delete(`/comments/${id}`);
  },

  // Toggle like on comment
  toggleLike: async (id: string): Promise<{ liked: boolean; likes_count: number }> => {
    const response = await apiClient.post<ApiResponse<{ liked: boolean; likes_count: number }>>(
      `/comments/${id}/like`
    );
    return response.data.data;
  },

  // Get users who liked a comment
  getLikes: async (id: string) => {
    const response = await apiClient.get(`/comments/${id}/likes`);
    return response.data.data;
  },
};
