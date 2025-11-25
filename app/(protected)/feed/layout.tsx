import { Metadata } from 'next';

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://socialfeed.com';

export const metadata: Metadata = {
  title: 'Feed',
  description: 'Stay connected with your friends and community. View the latest posts, share your moments, and engage with content from people you follow.',
  keywords: ['feed', 'social feed', 'news feed', 'posts', 'updates', 'friends posts'],
  openGraph: {
    title: 'Feed | Social Feed',
    description: 'Stay connected with your friends and community. View the latest posts and share your moments.',
    url: `${baseUrl}/feed`,
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'Feed | Social Feed',
    description: 'Stay connected with your friends and community.',
  },
  alternates: {
    canonical: `${baseUrl}/feed`,
  },
  robots: {
    index: false, // Feed is personalized, don't index
    follow: true,
  },
};

export default function FeedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
