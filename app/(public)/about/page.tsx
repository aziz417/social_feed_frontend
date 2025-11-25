import { Metadata } from 'next';
import { JsonLd } from '@/components/seo/JsonLd';

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://socialfeed.com';

export const metadata: Metadata = {
  title: 'About Us',
  description: 'Learn about Social Feed - a modern social networking platform connecting millions of people worldwide. Our mission is to bring people together through meaningful connections.',
  keywords: ['about social feed', 'social network', 'company', 'mission', 'team'],
  openGraph: {
    title: 'About Us | Social Feed',
    description: 'Learn about Social Feed - connecting millions worldwide.',
    url: `${baseUrl}/about`,
    type: 'website',
  },
  alternates: {
    canonical: `${baseUrl}/about`,
  },
};

// Static generation
export const dynamic = 'force-static';
export const revalidate = 86400; // Revalidate once per day

export default function AboutPage() {
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Social Feed',
    url: baseUrl,
    logo: `${baseUrl}/logo.png`,
    description: 'A modern social networking platform connecting millions of people worldwide.',
    foundingDate: '2024',
    founders: [
      {
        '@type': 'Person',
        name: 'Social Feed Team',
      },
    ],
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'BD',
    },
  };

  return (
    <>
      <JsonLd data={organizationSchema} />

      <div className="_about_page">
        <section className="_about_hero">
          <div className="container">
            <h1>About Social Feed</h1>
            <p className="_hero_subtitle">
              Connecting people, one post at a time
            </p>
          </div>
        </section>

        <section className="_about_mission">
          <div className="container">
            <div className="row align-items-center">
              <div className="col-lg-6">
                <h2>Our Mission</h2>
                <p>
                  At Social Feed, we believe in the power of connection. Our mission is to create
                  a platform where people from all walks of life can share their stories, build
                  meaningful relationships, and stay connected with the people who matter most.
                </p>
                <p>
                  We&apos;re committed to providing a safe, inclusive, and engaging environment
                  where everyone can express themselves freely and discover new perspectives.
                </p>
              </div>
              <div className="col-lg-6">
                <img
                  src="/assets/images/about-mission.svg"
                  alt="Our Mission"
                  className="_about_image"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="_about_values">
          <div className="container">
            <h2>Our Values</h2>
            <div className="row">
              <div className="col-md-4">
                <div className="_value_card">
                  <div className="_value_icon">
                    <svg xmlns="http://www.w3.org/2000/svg" width={48} height={48} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                      <circle cx={9} cy={7} r={4} />
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                  </div>
                  <h3>Community First</h3>
                  <p>
                    We prioritize our community&apos;s needs and continuously work to create
                    features that bring people together.
                  </p>
                </div>
              </div>
              <div className="col-md-4">
                <div className="_value_card">
                  <div className="_value_icon">
                    <svg xmlns="http://www.w3.org/2000/svg" width={48} height={48} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <rect x={3} y={11} width={18} height={11} rx={2} ry={2} />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </div>
                  <h3>Privacy & Security</h3>
                  <p>
                    Your privacy is our priority. We implement industry-leading security
                    measures to protect your data.
                  </p>
                </div>
              </div>
              <div className="col-md-4">
                <div className="_value_card">
                  <div className="_value_icon">
                    <svg xmlns="http://www.w3.org/2000/svg" width={48} height={48} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <circle cx={12} cy={12} r={10} />
                      <line x1={2} y1={12} x2={22} y2={12} />
                      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                    </svg>
                  </div>
                  <h3>Global Reach</h3>
                  <p>
                    We&apos;re building a global community that transcends borders and
                    connects people from around the world.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="_about_stats">
          <div className="container">
            <div className="row text-center">
              <div className="col-md-3">
                <div className="_stat_item">
                  <span className="_stat_number">10M+</span>
                  <span className="_stat_label">Active Users</span>
                </div>
              </div>
              <div className="col-md-3">
                <div className="_stat_item">
                  <span className="_stat_number">50M+</span>
                  <span className="_stat_label">Posts Shared</span>
                </div>
              </div>
              <div className="col-md-3">
                <div className="_stat_item">
                  <span className="_stat_number">100+</span>
                  <span className="_stat_label">Countries</span>
                </div>
              </div>
              <div className="col-md-3">
                <div className="_stat_item">
                  <span className="_stat_number">99.9%</span>
                  <span className="_stat_label">Uptime</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="_about_cta">
          <div className="container text-center">
            <h2>Join Our Community</h2>
            <p>Be part of millions of people sharing their stories every day.</p>
            <a href="/register" className="_cta_button">Get Started Free</a>
          </div>
        </section>
      </div>
    </>
  );
}
