import { useState, useEffect } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import StatusIndicator from '../common/StatusIndicator';
import './Navbar.css';

interface NavbarProps {
  name: string;
  available: boolean;
  availabilityText: string;
}

export default function Navbar({
  name,
  available,
  availabilityText,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);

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

        {/* Far Right Status & Action */}
        <div className="navbar-right">
          <div className="navbar-status-wrap">
            <StatusIndicator
              available={available}
              label={availabilityText}
              className="navbar-status"
            />
          </div>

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
          <div className="navbar-mobile-footer">
            <StatusIndicator available={available} label={availabilityText} />
          </div>
        </div>
      )}
    </header>
  );
}
