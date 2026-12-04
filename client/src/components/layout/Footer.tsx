import { ArrowUp, FileText } from 'lucide-react';
import './Footer.css';

interface FooterProps {
  name: string;
  role: string;
  location: string;
  onOpenResume: () => void;
}

export default function Footer({
  name,
  role,
  location,
  onOpenResume,
}: FooterProps) {
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="site-footer">
      <div className="site-container footer-compact">
        <div className="footer-copy font-mono">
          <span>© {currentYear} {name}</span>
          <span className="footer-sep">/</span>
          <span>{role}</span>
          <span className="footer-sep">/</span>
          <span>{location}</span>
        </div>

        <div className="footer-actions">
          <button
            type="button"
            className="footer-action-btn"
            onClick={onOpenResume}
          >
            <FileText size={13} />
            <span>Quick Resume</span>
          </button>

          <button
            type="button"
            className="footer-action-btn"
            onClick={scrollToTop}
            aria-label="Back to top of page"
          >
            <span>Back to top</span>
            <ArrowUp size={13} />
          </button>
        </div>
      </div>
    </footer>
  );
}
