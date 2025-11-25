import Link from 'next/link';

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="_public_layout">
      {/* Simple Header for Public Pages */}
      <header className="_public_header">
        <div className="container">
          <nav className="_public_nav">
            <Link href="/" className="_public_logo">
              <img src="/assets/images/logo.svg" alt="Social Feed" />
            </Link>
            <div className="_public_nav_links">
              <Link href="/about">About</Link>
              <Link href="/privacy">Privacy</Link>
              <Link href="/terms">Terms</Link>
              <Link href="/login" className="_public_login_btn">Login</Link>
            </div>
          </nav>
        </div>
      </header>

      <main className="_public_main">
        {children}
      </main>

      {/* Footer */}
      <footer className="_public_footer">
        <div className="container">
          <div className="_footer_content">
            <div className="_footer_brand">
              <img src="/assets/images/logo.svg" alt="Social Feed" />
              <p>Connect with friends, share moments, and build meaningful relationships.</p>
            </div>
            <div className="_footer_links">
              <div className="_footer_column">
                <h4>Company</h4>
                <Link href="/about">About Us</Link>
                <Link href="/careers">Careers</Link>
                <Link href="/press">Press</Link>
              </div>
              <div className="_footer_column">
                <h4>Legal</h4>
                <Link href="/privacy">Privacy Policy</Link>
                <Link href="/terms">Terms of Service</Link>
                <Link href="/cookies">Cookie Policy</Link>
              </div>
              <div className="_footer_column">
                <h4>Support</h4>
                <Link href="/help">Help Center</Link>
                <Link href="/contact">Contact Us</Link>
                <Link href="/faq">FAQ</Link>
              </div>
            </div>
          </div>
          <div className="_footer_bottom">
            <p>&copy; {new Date().getFullYear()} Social Feed. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
