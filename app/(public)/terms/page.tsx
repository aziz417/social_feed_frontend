import { Metadata } from 'next';

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://socialfeed.com';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Read Social Feed\'s Terms of Service to understand the rules and guidelines for using our platform. By using Social Feed, you agree to these terms.',
  keywords: ['terms of service', 'terms and conditions', 'user agreement', 'rules', 'guidelines'],
  openGraph: {
    title: 'Terms of Service | Social Feed',
    description: 'Understand the rules and guidelines for using Social Feed.',
    url: `${baseUrl}/terms`,
    type: 'website',
  },
  alternates: {
    canonical: `${baseUrl}/terms`,
  },
};

// Static generation
export const dynamic = 'force-static';
export const revalidate = 86400;

export default function TermsPage() {
  const lastUpdated = 'November 25, 2025';

  return (
    <div className="_legal_page">
      <div className="container">
        <article className="_legal_content">
          <header className="_legal_header">
            <h1>Terms of Service</h1>
            <p className="_last_updated">Last updated: {lastUpdated}</p>
          </header>

          <section className="_legal_section">
            <h2>1. Acceptance of Terms</h2>
            <p>
              By accessing or using Social Feed, you agree to be bound by these Terms of
              Service and all applicable laws and regulations. If you do not agree with
              any of these terms, you are prohibited from using or accessing this platform.
            </p>
          </section>

          <section className="_legal_section">
            <h2>2. Use License</h2>
            <p>
              Permission is granted to temporarily access and use Social Feed for personal,
              non-commercial purposes. This is the grant of a license, not a transfer of title,
              and under this license you may not:
            </p>
            <ul>
              <li>Modify or copy the materials</li>
              <li>Use the materials for any commercial purpose</li>
              <li>Attempt to decompile or reverse engineer any software</li>
              <li>Remove any copyright or proprietary notations</li>
              <li>Transfer the materials to another person</li>
            </ul>
          </section>

          <section className="_legal_section">
            <h2>3. User Accounts</h2>
            <h3>3.1 Account Creation</h3>
            <p>
              You must be at least 13 years old to create an account. You are responsible
              for maintaining the confidentiality of your account credentials.
            </p>

            <h3>3.2 Account Security</h3>
            <p>
              You are responsible for all activities that occur under your account. Notify
              us immediately of any unauthorized use of your account.
            </p>
          </section>

          <section className="_legal_section">
            <h2>4. User Content</h2>
            <h3>4.1 Your Content</h3>
            <p>
              You retain ownership of content you post. By posting content, you grant us
              a non-exclusive, worldwide, royalty-free license to use, display, and
              distribute your content on our platform.
            </p>

            <h3>4.2 Content Standards</h3>
            <p>You agree not to post content that:</p>
            <ul>
              <li>Is illegal, harmful, or violates others&apos; rights</li>
              <li>Contains hate speech, harassment, or threats</li>
              <li>Is sexually explicit or pornographic</li>
              <li>Infringes on intellectual property rights</li>
              <li>Contains malware or harmful code</li>
              <li>Is spam or misleading</li>
            </ul>
          </section>

          <section className="_legal_section">
            <h2>5. Prohibited Activities</h2>
            <p>You may not:</p>
            <ul>
              <li>Use the platform for illegal purposes</li>
              <li>Impersonate others or provide false information</li>
              <li>Interfere with or disrupt the platform</li>
              <li>Attempt to gain unauthorized access</li>
              <li>Collect user data without consent</li>
              <li>Use bots or automated tools without permission</li>
              <li>Engage in any activity that could harm the platform</li>
            </ul>
          </section>

          <section className="_legal_section">
            <h2>6. Intellectual Property</h2>
            <p>
              The platform and its original content, features, and functionality are owned
              by Social Feed and are protected by international copyright, trademark,
              patent, trade secret, and other intellectual property laws.
            </p>
          </section>

          <section className="_legal_section">
            <h2>7. Privacy</h2>
            <p>
              Your use of Social Feed is also governed by our Privacy Policy. Please
              review our Privacy Policy to understand our practices regarding your
              personal data.
            </p>
          </section>

          <section className="_legal_section">
            <h2>8. Termination</h2>
            <p>
              We may terminate or suspend your account immediately, without prior notice
              or liability, for any reason, including breach of these Terms. Upon
              termination, your right to use the platform will immediately cease.
            </p>
          </section>

          <section className="_legal_section">
            <h2>9. Disclaimer</h2>
            <p>
              Social Feed is provided &quot;as is&quot; without warranties of any kind, express or
              implied. We do not warrant that the platform will be uninterrupted, secure,
              or error-free.
            </p>
          </section>

          <section className="_legal_section">
            <h2>10. Limitation of Liability</h2>
            <p>
              In no event shall Social Feed be liable for any indirect, incidental,
              special, consequential, or punitive damages arising out of your use of
              the platform.
            </p>
          </section>

          <section className="_legal_section">
            <h2>11. Governing Law</h2>
            <p>
              These Terms shall be governed by and construed in accordance with the laws
              of Bangladesh, without regard to its conflict of law provisions.
            </p>
          </section>

          <section className="_legal_section">
            <h2>12. Changes to Terms</h2>
            <p>
              We reserve the right to modify or replace these Terms at any time. We will
              provide notice of any changes by updating the &quot;Last updated&quot; date.
              Your continued use of the platform after changes constitutes acceptance
              of the new Terms.
            </p>
          </section>

          <section className="_legal_section">
            <h2>13. Contact Us</h2>
            <p>
              If you have any questions about these Terms, please contact us at:
            </p>
            <ul>
              <li>Email: legal@socialfeed.com</li>
              <li>Address: Social Feed Inc., 123 Tech Street, City, Country</li>
            </ul>
          </section>
        </article>
      </div>
    </div>
  );
}
