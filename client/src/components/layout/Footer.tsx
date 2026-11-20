import { ArrowUp } from 'lucide-react';
import { SocialLinks } from '../../types';
import './Footer.css';

interface FooterProps {
  name: string;
  role: string;
  location: string;
  social: SocialLinks;
}

export default function Footer({ name, role, location, social }: FooterProps) {
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="site-footer">
      <div className="site-container">
        {/* Top Info Bar */}
        <div className="footer-top">
          <div className="footer-identity">
            <span className="footer-name font-serif">{name}</span>
            <span className="footer-role">{role}</span>
          </div>

          <div className="footer-meta">
            <span className="label-caps">LOCATION</span>
            <span className="font-mono footer-location">{location}</span>
          </div>

          <button
            className="footer-back-to-top"
            onClick={scrollToTop}
            aria-label="Back to top of page"
          >
            <span>Back to top</span>
            <ArrowUp size={14} />
          </button>
        </div>

        <div className="footer-divider" />

        {/* Bottom Credits & Links */}
        <div className="footer-bottom">
          <div className="footer-copy font-mono">
            <span>© {currentYear} {name}. All rights reserved.</span>
            <span className="footer-sep">/</span>
            <span>Minimalist Editorial Edition</span>
          </div>

          <div className="footer-links">
            {social.github && (
              <a href={social.github} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
            )}
            {social.linkedin && (
              <a href={social.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
            )}
            {social.email && (
              <a href={social.email}>
                Email
              </a>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
