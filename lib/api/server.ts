// Server-side API functions for SSR/SSG
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { Post, FeedResponse, ApiResponse, LikedUser } from '@/types';
import { cache } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

// Helper function for server-side fetch with auth
async function serverFetch<T>(
  endpoint: string,
  options: RequestInit = {},
  requireAuth: boolean = true
): Promise<T> {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...options.headers,
  };

  if (requireAuth) {
    const session = await getServerSession(authOptions);
    if (session?.accessToken) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${session.accessToken}`;
    }
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

// Cached server-side API functions
// Using React cache() for request deduplication

// Get feed - cached per request (cursor-based pagination)
export const getServerFeed = cache(
  async (cursor?: string | null, perPage: number = 10): Promise<FeedResponse> => {
    const params = new URLSearchParams({
      per_page: String(perPage),
    });
    if (cursor) {
      params.append('cursor', cursor);
    }
    return serverFetch<FeedResponse>(`/feed?${params.toString()}`);
  }
);

// Get single post - cached per request
export const getServerPost = cache(async (id: string): Promise<Post> => {
  const response = await serverFetch<ApiResponse<Post>>(`/posts/${id}`);
  return response.data;
});

// Get public feed (no auth required) - for SSG
export const getPublicFeed = cache(
  async (cursor?: string, perPage: number = 10): Promise<FeedResponse> => {
    const params = new URLSearchParams({ per_page: String(perPage) });
    if (cursor) {
      params.append('cursor', cursor);
    }
    return serverFetch<FeedResponse>(`/feed/public?${params.toString()}`, {}, false);
  }
);

// Get post likes
export const getServerPostLikes = cache(async (postId: string): Promise<LikedUser[]> => {
  const response = await serverFetch<ApiResponse<LikedUser[]>>(`/posts/${postId}/likes`);
  return response.data;
});

// Get user profile (public) - for SSG
export const getPublicUserProfile = cache(async (userId: string) => {
  return serverFetch<ApiResponse<{
    id: string;
    first_name: string;
    last_name: string;
    posts_count: number;
    followers_count: number;
    following_count: number;
  }>>(`/users/${userId}/profile`, {}, false);
});

// Revalidation helpers
export const revalidatePaths = {
  feed: '/feed',
  post: (id: string) => `/post/${id}`,
  profile: (id: string) => `/profile/${id}`,
};
