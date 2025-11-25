import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { authOptions } from '@/lib/auth';
import { JsonLd } from '@/components/seo/JsonLd';

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://socialfeed.com';

export const metadata: Metadata = {
  title: 'Social Feed - Connect, Share, and Build Meaningful Relationships',
  description: 'Join Social Feed, the modern social networking platform where millions connect with friends, share moments, and build meaningful relationships. Sign up for free today!',
  keywords: [
    'social media',
    'social network',
    'connect with friends',
    'share photos',
    'social platform',
    'networking',
    'community',
    'posts',
    'friends',
  ],
  openGraph: {
    title: 'Social Feed - Connect, Share, and Build Meaningful Relationships',
    description: 'Join millions of people sharing their stories on Social Feed.',
    url: baseUrl,
    type: 'website',
    images: [
      {
        url: `${baseUrl}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: 'Social Feed - Social Networking Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Social Feed - Connect and Share',
    description: 'Join millions of people sharing their stories.',
  },
  alternates: {
    canonical: baseUrl,
  },
};

// Enable static generation for the landing page
export const dynamic = 'force-static';
export const revalidate = 3600; // Revalidate every hour

export default async function HomePage() {
  // Check if user is logged in - redirect to feed
  const session = await getServerSession(authOptions);
  if (session) {
    redirect('/feed');
  }

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Social Feed',
    url: baseUrl,
    description: 'A modern social networking platform',
    potentialAction: {
      '@type': 'SearchAction',
      target: `${baseUrl}/search?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <>
      <JsonLd data={websiteSchema} />

      <div className="_landing_page">
        {/* Hero Section */}
        <header className="_landing_header">
          <nav className="_landing_nav container">
            <Link href="/" className="_landing_logo">
              <img src="/assets/images/logo.svg" alt="Social Feed" />
            </Link>
            <div className="_landing_nav_buttons">
              <Link href="/login" className="_nav_login_btn">Log In</Link>
              <Link href="/register" className="_nav_signup_btn">Sign Up</Link>
            </div>
          </nav>

          <section className="_hero_section container">
            <div className="row align-items-center">
              <div className="col-lg-6">
                <h1 className="_hero_title">
                  Connect with friends and the world around you
                </h1>
                <p className="_hero_subtitle">
                  Share your moments, discover what&apos;s happening, and connect with
                  people who matter most to you.
                </p>
                <div className="_hero_cta">
                  <Link href="/register" className="_hero_btn_primary">
                    Get Started Free
                  </Link>
                  <Link href="/about" className="_hero_btn_secondary">
                    Learn More
                  </Link>
                </div>
                <div className="_hero_stats">
                  <div className="_stat">
                    <strong>10M+</strong>
                    <span>Active Users</span>
                  </div>
                  <div className="_stat">
                    <strong>50M+</strong>
                    <span>Posts Shared</span>
                  </div>
                  <div className="_stat">
                    <strong>100+</strong>
                    <span>Countries</span>
                  </div>
                </div>
              </div>
              <div className="col-lg-6">
                <div className="_hero_image">
                  <img
                    src="/assets/images/hero-illustration.svg"
                    alt="Social Feed - Connect with friends"
                    loading="eager"
                  />
                </div>
              </div>
            </div>
          </section>
        </header>

        {/* Features Section */}
        <section className="_features_section">
          <div className="container">
            <h2 className="_section_title">Why Choose Social Feed?</h2>
            <p className="_section_subtitle">
              Everything you need to stay connected and share your story
            </p>

            <div className="row">
              <div className="col-md-4">
                <article className="_feature_card">
                  <div className="_feature_icon">
                    <svg xmlns="http://www.w3.org/2000/svg" width={32} height={32} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                      <polyline points="22,6 12,13 2,6" />
                    </svg>
                  </div>
                  <h3>Easy Sharing</h3>
                  <p>
                    Share photos, videos, and updates with your friends and family
                    in just a few clicks.
                  </p>
                </article>
              </div>
              <div className="col-md-4">
                <article className="_feature_card">
                  <div className="_feature_icon">
                    <svg xmlns="http://www.w3.org/2000/svg" width={32} height={32} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                      <circle cx={9} cy={7} r={4} />
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                  </div>
                  <h3>Build Community</h3>
                  <p>
                    Connect with like-minded people, join groups, and build
                    meaningful relationships.
                  </p>
                </article>
              </div>
              <div className="col-md-4">
                <article className="_feature_card">
                  <div className="_feature_icon">
                    <svg xmlns="http://www.w3.org/2000/svg" width={32} height={32} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <rect x={3} y={11} width={18} height={11} rx={2} ry={2} />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </div>
                  <h3>Privacy First</h3>
                  <p>
                    Your data is protected with industry-leading security. You
                    control who sees your content.
                  </p>
                </article>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="_how_section">
          <div className="container">
            <h2 className="_section_title">How It Works</h2>
            <div className="row">
              <div className="col-md-4">
                <div className="_step_card">
                  <div className="_step_number">1</div>
                  <h3>Create Account</h3>
                  <p>Sign up for free in seconds with your email or social account.</p>
                </div>
              </div>
              <div className="col-md-4">
                <div className="_step_card">
                  <div className="_step_number">2</div>
                  <h3>Build Your Profile</h3>
                  <p>Add your photo, bio, and interests to let others know who you are.</p>
                </div>
              </div>
              <div className="col-md-4">
                <div className="_step_card">
                  <div className="_step_number">3</div>
                  <h3>Start Connecting</h3>
                  <p>Find friends, share content, and engage with your community.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="_cta_section">
          <div className="container text-center">
            <h2>Ready to Get Started?</h2>
            <p>Join millions of people already using Social Feed</p>
            <Link href="/register" className="_cta_btn">
              Create Free Account
            </Link>
          </div>
        </section>

        {/* Footer */}
        <footer className="_landing_footer">
          <div className="container">
            <div className="_footer_top">
              <div className="_footer_brand">
                <img src="/assets/images/logo.svg" alt="Social Feed" />
                <p>Connect with friends and the world around you on Social Feed.</p>
              </div>
              <div className="_footer_links_grid">
                <div className="_footer_col">
                  <h4>Product</h4>
                  <Link href="/features">Features</Link>
                  <Link href="/mobile">Mobile App</Link>
                  <Link href="/desktop">Desktop App</Link>
                </div>
                <div className="_footer_col">
                  <h4>Company</h4>
                  <Link href="/about">About Us</Link>
                  <Link href="/careers">Careers</Link>
                  <Link href="/press">Press</Link>
                </div>
                <div className="_footer_col">
                  <h4>Legal</h4>
                  <Link href="/privacy">Privacy Policy</Link>
                  <Link href="/terms">Terms of Service</Link>
                  <Link href="/cookies">Cookie Policy</Link>
                </div>
                <div className="_footer_col">
                  <h4>Support</h4>
                  <Link href="/help">Help Center</Link>
                  <Link href="/contact">Contact Us</Link>
                  <Link href="/faq">FAQ</Link>
                </div>
              </div>
            </div>
            <div className="_footer_bottom">
              <p>&copy; {new Date().getFullYear()} Social Feed. All rights reserved.</p>
              <div className="_social_links">
                <a href="https://facebook.com/socialfeed" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                  <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                  </svg>
                </a>
                <a href="https://twitter.com/socialfeed" target="_blank" rel="noopener noreferrer" aria-label="Twitter">
                  <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24" fill="currentColor">
                    <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z" />
                  </svg>
                </a>
                <a href="https://instagram.com/socialfeed" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                  <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                    <rect x={2} y={2} width={20} height={20} rx={5} ry={5} />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
