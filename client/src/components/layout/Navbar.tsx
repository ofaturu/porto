import { useState, useEffect } from 'react';
import { Menu, X, ArrowUpRight, Command } from 'lucide-react';
import './Navbar.css';

interface NavbarProps {
  name: string;
  onOpenCommandPalette: () => void;
}

export default function Navbar({ name, onOpenCommandPalette }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);

      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        setScrollProgress(Math.min(100, (window.scrollY / docHeight) * 100));
      }

      const sections = ['hero', 'works', 'about', 'expertise', 'journey', 'contact'];
      const scrollPos = window.scrollY + 200;

      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Work', href: '#works', id: 'works' },
    { label: 'About', href: '#about', id: 'about' },
    { label: 'Expertise', href: '#expertise', id: 'expertise' },
    { label: 'Journey', href: '#journey', id: 'journey' },
    { label: 'Contact', href: '#contact', id: 'contact' },
  ];

  return (
    <header className={`site-header ${scrolled ? 'site-header--scrolled' : ''}`}>
      {/* Subtle Top Reading Progress Bar */}
      <div
        className="navbar-progress"
        style={{ width: `${scrollProgress}%` }}
        aria-hidden="true"
      />

      <div className="site-container navbar-container">
        {/* Wordmark */}
        <a href="#hero" className="navbar-brand">
          <span className="navbar-brand__name font-serif">{name}</span>
          <span className="navbar-brand__dot" aria-hidden="true">/</span>
          <span className="navbar-brand__tag label-caps">FOLIO</span>
        </a>

        {/* Desktop Nav Links */}
        <nav className="navbar-links" aria-label="Main Navigation">
          {navLinks.map((link) => (
            <a
              key={link.id}
              href={link.href}
              className={`navbar-link ${activeSection === link.id ? 'navbar-link--active' : ''}`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Far Right Actions */}
        <div className="navbar-right">
          <button
            type="button"
            className="navbar-cmd-btn font-mono"
            onClick={onOpenCommandPalette}
            title="Quick Jump & Actions (Ctrl+K)"
            aria-label="Open Quick Command Palette"
          >
            <Command size={12} />
            <span>K</span>
          </button>

          <a href="#contact" className="navbar-cta-link">
            <span>Inquire</span>
            <ArrowUpRight size={13} />
          </a>

          {/* Mobile Hamburger Toggle */}
          <button
            className="navbar-mobile-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="navbar-mobile-drawer">
          <nav className="navbar-mobile-nav">
            {navLinks.map((link) => (
              <a
                key={link.id}
                href={link.href}
                className={`navbar-mobile-link ${activeSection === link.id ? 'navbar-mobile-link--active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>{link.label}</span>
                <ArrowUpRight size={16} />
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
