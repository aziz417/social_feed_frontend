// Posts API Functions
import apiClient from './client';
import { Post, CreatePostData, UpdatePostData, FeedResponse, ApiResponse, LikedUser } from '@/types';

export const postsApi = {
  // Get feed with cursor-based pagination
  getFeed: async (cursor?: string | null, perPage: number = 10): Promise<FeedResponse> => {
    const params: Record<string, string | number> = {
      per_page: perPage,
    };
    if (cursor) {
      params.cursor = cursor;
    }
    const response = await apiClient.get<FeedResponse>('/feed', { params });
    return response.data;
  },

  // Get single post
  getPost: async (id: string): Promise<Post> => {
    const response = await apiClient.get<ApiResponse<Post>>(`/posts/${id}`);
    return response.data.data;
  },

  // Create post
  createPost: async (data: CreatePostData): Promise<Post> => {
    const formData = new FormData();

    if (data.content_text) {
      formData.append('content_text', data.content_text);
    }
    if (data.content_image) {
      formData.append('content_image', data.content_image);
    }
    if (data.visibility) {
      formData.append('visibility', data.visibility);
    }

    const response = await apiClient.post<ApiResponse<Post>>('/posts', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.data;
  },

  // Update post
  updatePost: async (id: string, data: UpdatePostData): Promise<Post> => {
    const response = await apiClient.put<ApiResponse<Post>>(`/posts/${id}`, data);
    return response.data.data;
  },

  // Delete post
  deletePost: async (id: string): Promise<void> => {
    await apiClient.delete(`/posts/${id}`);
  },

  // Toggle like on post
  toggleLike: async (id: string): Promise<{ liked: boolean; likes_count: number }> => {
    const response = await apiClient.post<ApiResponse<{ liked: boolean; likes_count: number }>>(
      `/posts/${id}/like`
    );
    return response.data.data;
  },

  // Get users who liked a post
  getLikes: async (id: string): Promise<LikedUser[]> => {
    const response = await apiClient.get<ApiResponse<LikedUser[]>>(`/posts/${id}/likes`);
    return response.data.data;
  },
};
