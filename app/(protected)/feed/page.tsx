import { Suspense } from 'react';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { getServerFeed } from '@/lib/api/server';
import FeedClient from './FeedClient';
import FeedSkeleton from './FeedSkeleton';
import { Metadata } from 'next';

// SEO Metadata
export const metadata: Metadata = {
  title: 'Feed | Social Feed',
  description: 'See the latest posts from your friends and community. Share your thoughts, photos, and connect with others.',
  openGraph: {
    title: 'Feed | Social Feed',
    description: 'See the latest posts from your friends and community.',
    type: 'website',
  },
};

// Force dynamic rendering for authenticated content
export const dynamic = 'force-dynamic';

async function FeedContent() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/login');
  }

  try {
    // Fetch initial feed data on the server
    const feedResponse = await getServerFeed(null, 10);

    return (
      <FeedClient
        initialPosts={feedResponse.data || []}
        initialCursor={feedResponse.meta?.next_cursor || null}
      />
    );
  } catch (error) {
    console.error('Error fetching feed:', error);
    // Return empty feed on error - client will retry
    return (
      <FeedClient
        initialPosts={[]}
        initialCursor={null}
      />
    );
  }
}

export default function FeedPage() {
  return (
    <Suspense fallback={<FeedSkeleton />}>
      <FeedContent />
    </Suspense>
  );
}
