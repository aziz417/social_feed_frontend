import { Metadata } from 'next';

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://socialfeed.com';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Read Social Feed\'s Privacy Policy to understand how we collect, use, and protect your personal information. Your privacy matters to us.',
  keywords: ['privacy policy', 'data protection', 'personal information', 'GDPR', 'privacy'],
  openGraph: {
    title: 'Privacy Policy | Social Feed',
    description: 'Learn how Social Feed protects your privacy and handles your data.',
    url: `${baseUrl}/privacy`,
    type: 'website',
  },
  alternates: {
    canonical: `${baseUrl}/privacy`,
  },
};

// Static generation
export const dynamic = 'force-static';
export const revalidate = 86400;

export default function PrivacyPage() {
  const lastUpdated = 'November 25, 2025';

  return (
    <div className="_legal_page">
      <div className="container">
        <article className="_legal_content">
          <header className="_legal_header">
            <h1>Privacy Policy</h1>
            <p className="_last_updated">Last updated: {lastUpdated}</p>
          </header>

          <section className="_legal_section">
            <h2>1. Introduction</h2>
            <p>
              Welcome to Social Feed. We respect your privacy and are committed to protecting
              your personal data. This privacy policy explains how we collect, use, disclose,
              and safeguard your information when you use our platform.
            </p>
          </section>

          <section className="_legal_section">
            <h2>2. Information We Collect</h2>
            <h3>2.1 Information You Provide</h3>
            <ul>
              <li><strong>Account Information:</strong> Name, email address, password, and profile picture</li>
              <li><strong>Profile Information:</strong> Bio, location, interests, and other profile details</li>
              <li><strong>Content:</strong> Posts, comments, photos, and other content you share</li>
              <li><strong>Communications:</strong> Messages and interactions with other users</li>
            </ul>

            <h3>2.2 Information Collected Automatically</h3>
            <ul>
              <li><strong>Device Information:</strong> IP address, browser type, operating system</li>
              <li><strong>Usage Data:</strong> Pages visited, features used, time spent on platform</li>
              <li><strong>Cookies:</strong> Session cookies, preference cookies, and analytics cookies</li>
            </ul>
          </section>

          <section className="_legal_section">
            <h2>3. How We Use Your Information</h2>
            <p>We use your information to:</p>
            <ul>
              <li>Provide and maintain our services</li>
              <li>Personalize your experience</li>
              <li>Process transactions and send related information</li>
              <li>Send promotional communications (with your consent)</li>
              <li>Respond to your comments and questions</li>
              <li>Improve our platform and develop new features</li>
              <li>Detect and prevent fraud and abuse</li>
            </ul>
          </section>

          <section className="_legal_section">
            <h2>4. Information Sharing</h2>
            <p>We may share your information with:</p>
            <ul>
              <li><strong>Other Users:</strong> Profile information and public posts</li>
              <li><strong>Service Providers:</strong> Third parties that help us operate our platform</li>
              <li><strong>Legal Requirements:</strong> When required by law or to protect rights</li>
              <li><strong>Business Transfers:</strong> In connection with mergers or acquisitions</li>
            </ul>
            <p>We never sell your personal data to third parties.</p>
          </section>

          <section className="_legal_section">
            <h2>5. Data Security</h2>
            <p>
              We implement appropriate technical and organizational security measures to protect
              your personal data, including:
            </p>
            <ul>
              <li>Encryption of data in transit and at rest</li>
              <li>Regular security assessments and audits</li>
              <li>Access controls and authentication mechanisms</li>
              <li>Employee training on data protection</li>
            </ul>
          </section>

          <section className="_legal_section">
            <h2>6. Your Rights</h2>
            <p>You have the right to:</p>
            <ul>
              <li><strong>Access:</strong> Request a copy of your personal data</li>
              <li><strong>Rectification:</strong> Correct inaccurate or incomplete data</li>
              <li><strong>Erasure:</strong> Request deletion of your data</li>
              <li><strong>Portability:</strong> Receive your data in a portable format</li>
              <li><strong>Objection:</strong> Object to certain processing activities</li>
              <li><strong>Withdraw Consent:</strong> Withdraw consent at any time</li>
            </ul>
          </section>

          <section className="_legal_section">
            <h2>7. Cookies Policy</h2>
            <p>
              We use cookies and similar technologies to enhance your experience. You can
              control cookies through your browser settings. For more details, see our
              Cookie Policy.
            </p>
          </section>

          <section className="_legal_section">
            <h2>8. Children&apos;s Privacy</h2>
            <p>
              Our platform is not intended for children under 13 years of age. We do not
              knowingly collect personal information from children under 13.
            </p>
          </section>

          <section className="_legal_section">
            <h2>9. International Data Transfers</h2>
            <p>
              Your information may be transferred to and processed in countries other than
              your own. We ensure appropriate safeguards are in place for such transfers.
            </p>
          </section>

          <section className="_legal_section">
            <h2>10. Changes to This Policy</h2>
            <p>
              We may update this privacy policy from time to time. We will notify you of
              any changes by posting the new policy on this page and updating the
              &quot;Last updated&quot; date.
            </p>
          </section>

          <section className="_legal_section">
            <h2>11. Contact Us</h2>
            <p>
              If you have questions about this privacy policy or our data practices,
              please contact us at:
            </p>
            <ul>
              <li>Email: privacy@socialfeed.com</li>
              <li>Address: Social Feed Inc., 123 Tech Street, City, Country</li>
            </ul>
          </section>
        </article>
      </div>
    </div>
  );
}
