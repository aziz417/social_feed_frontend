import { Metadata } from 'next';

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://socialfeed.com';

export const metadata: Metadata = {
  title: 'Create Account',
  description: 'Join Social Feed today! Create your free account to connect with friends, share moments, and build meaningful relationships with millions of users.',
  keywords: ['register', 'sign up', 'create account', 'join social feed', 'new account'],
  openGraph: {
    title: 'Create Account | Social Feed',
    description: 'Join Social Feed today! Create your free account to connect with friends and share moments.',
    url: `${baseUrl}/register`,
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'Create Account | Social Feed',
    description: 'Join Social Feed today! Create your free account to connect with friends.',
  },
  alternates: {
    canonical: `${baseUrl}/register`,
  },
};

export default function RegisterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
