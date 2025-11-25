import { Metadata } from 'next';

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://socialfeed.com';

export const metadata: Metadata = {
  title: 'Login',
  description: 'Login to Social Feed to connect with friends, share moments, and stay updated with your community. Access your account securely.',
  keywords: ['login', 'sign in', 'social feed login', 'account access'],
  openGraph: {
    title: 'Login | Social Feed',
    description: 'Login to Social Feed to connect with friends and share your moments.',
    url: `${baseUrl}/login`,
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'Login | Social Feed',
    description: 'Login to Social Feed to connect with friends and share your moments.',
  },
  alternates: {
    canonical: `${baseUrl}/login`,
  },
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
