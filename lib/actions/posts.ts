'use server';

import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { Post, ApiResponse } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

// Server action to create a post
export async function createPostAction(formData: FormData): Promise<{ success: boolean; post?: Post; error?: string }> {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.accessToken) {
      return { success: false, error: 'Unauthorized' };
    }

    const response = await fetch(`${API_URL}/posts`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${session.accessToken}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      return { success: false, error: error.message || 'Failed to create post' };
    }

    const data: ApiResponse<Post> = await response.json();

    // Revalidate the feed page
    revalidatePath('/feed');

    return { success: true, post: data.data };
  } catch (error) {
    console.error('Create post error:', error);
    return { success: false, error: 'Something went wrong' };
  }
}

// Server action to toggle like
export async function toggleLikeAction(postId: string): Promise<{ success: boolean; liked?: boolean; likes_count?: number; error?: string }> {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.accessToken) {
      return { success: false, error: 'Unauthorized' };
    }

    const response = await fetch(`${API_URL}/posts/${postId}/like`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.accessToken}`,
      },
    });

    if (!response.ok) {
      return { success: false, error: 'Failed to toggle like' };
    }

    const data: ApiResponse<{ liked: boolean; likes_count: number }> = await response.json();

    // Revalidate the feed
    revalidatePath('/feed');

    return { success: true, ...data.data };
  } catch (error) {
    console.error('Toggle like error:', error);
    return { success: false, error: 'Something went wrong' };
  }
}

// Server action to delete post
export async function deletePostAction(postId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.accessToken) {
      return { success: false, error: 'Unauthorized' };
    }

    const response = await fetch(`${API_URL}/posts/${postId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${session.accessToken}`,
      },
    });

    if (!response.ok) {
      return { success: false, error: 'Failed to delete post' };
    }

    // Revalidate the feed
    revalidatePath('/feed');

    return { success: true };
  } catch (error) {
    console.error('Delete post error:', error);
    return { success: false, error: 'Something went wrong' };
  }
}
