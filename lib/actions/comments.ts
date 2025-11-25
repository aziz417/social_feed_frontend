'use server';

import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { Comment, ApiResponse } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

// Server action to create a comment
export async function createCommentAction(
  postId: string,
  commentText: string
): Promise<{ success: boolean; comment?: Comment; error?: string }> {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.accessToken) {
      return { success: false, error: 'Unauthorized' };
    }

    const response = await fetch(`${API_URL}/posts/${postId}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.accessToken}`,
      },
      body: JSON.stringify({ comment_text: commentText }),
    });

    if (!response.ok) {
      const error = await response.json();
      return { success: false, error: error.message || 'Failed to create comment' };
    }

    const data: ApiResponse<Comment> = await response.json();

    // Revalidate the feed page
    revalidatePath('/feed');

    return { success: true, comment: data.data };
  } catch (error) {
    console.error('Create comment error:', error);
    return { success: false, error: 'Something went wrong' };
  }
}

// Server action to create a reply
export async function createReplyAction(
  commentId: string,
  replyText: string
): Promise<{ success: boolean; reply?: Comment; error?: string }> {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.accessToken) {
      return { success: false, error: 'Unauthorized' };
    }

    const response = await fetch(`${API_URL}/comments/${commentId}/replies`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.accessToken}`,
      },
      body: JSON.stringify({ comment_text: replyText }),
    });

    if (!response.ok) {
      const error = await response.json();
      return { success: false, error: error.message || 'Failed to create reply' };
    }

    const data: ApiResponse<Comment> = await response.json();

    // Revalidate the feed
    revalidatePath('/feed');

    return { success: true, reply: data.data };
  } catch (error) {
    console.error('Create reply error:', error);
    return { success: false, error: 'Something went wrong' };
  }
}

// Server action to toggle comment like
export async function toggleCommentLikeAction(
  commentId: string
): Promise<{ success: boolean; liked?: boolean; likes_count?: number; error?: string }> {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.accessToken) {
      return { success: false, error: 'Unauthorized' };
    }

    const response = await fetch(`${API_URL}/comments/${commentId}/like`, {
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

    return { success: true, ...data.data };
  } catch (error) {
    console.error('Toggle comment like error:', error);
    return { success: false, error: 'Something went wrong' };
  }
}

// Server action to delete comment
export async function deleteCommentAction(
  commentId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.accessToken) {
      return { success: false, error: 'Unauthorized' };
    }

    const response = await fetch(`${API_URL}/comments/${commentId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${session.accessToken}`,
      },
    });

    if (!response.ok) {
      return { success: false, error: 'Failed to delete comment' };
    }

    // Revalidate the feed
    revalidatePath('/feed');

    return { success: true };
  } catch (error) {
    console.error('Delete comment error:', error);
    return { success: false, error: 'Something went wrong' };
  }
}
