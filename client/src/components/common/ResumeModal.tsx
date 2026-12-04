import { useEffect } from 'react';
import { PortfolioConfig, Project } from '../../types';
import { Printer, X } from 'lucide-react';
import Button from './Button';
import './ResumeModal.css';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: PortfolioConfig;
  projects: Project[];
}

export default function ResumeModal({
  isOpen,
  onClose,
  config,
  projects,
}: ResumeModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="resume-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Quick Resume"
    >
      <div className="resume-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="resume-toolbar no-print">
          <span className="label-caps">QUICK RESUME // SYNCED WITH PORTFOLIO</span>
          <div className="resume-toolbar-actions">
            <Button
              variant="primary"
              size="sm"
              icon={<Printer size={13} />}
              onClick={() => window.print()}
            >
              Print / Save PDF
            </Button>
            <button
              type="button"
              className="resume-close-btn"
              onClick={onClose}
              aria-label="Close resume"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="resume-body">
          <header className="resume-head">
            <div>
              <h2 className="resume-name font-serif">{config.name}</h2>
              <p className="resume-role">{config.role} · {config.location}</p>
            </div>
            <div className="resume-contact font-mono">
              <span>{config.contact.email}</span>
              <span>{config.contact.social.github}</span>
            </div>
          </header>

          <p className="resume-summary">{config.about.headline}</p>

          <div className="resume-cols">
            <section className="resume-section">
              <h3 className="resume-sec-title label-caps">EXPERIENCE &amp; TIMELINE</h3>
              <div className="resume-list">
                {config.journey.map((item, idx) => (
                  <div key={idx} className="resume-entry">
                    <div className="resume-entry-top">
                      <strong>{item.title}</strong>
                      <span className="font-mono">{item.year}</span>
                    </div>
                    <div className="resume-entry-sub">{item.role}</div>
                    <p className="resume-entry-desc">{item.description}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="resume-section">
              <h3 className="resume-sec-title label-caps">TECHNICAL TOOLCHAIN</h3>
              <div className="resume-skills">
                {config.skills.map((group) => (
                  <div key={group.category} className="resume-skill-group">
                    <strong>{group.category}</strong>
                    <p>{group.skills.join(' · ')}</p>
                  </div>
                ))}
              </div>

              <h3 className="resume-sec-title label-caps" style={{ marginTop: '1.25rem' }}>
                SELECTED PROJECTS
              </h3>
              <div className="resume-projects">
                {projects.slice(0, 4).map((p) => (
                  <div key={p.id} className="resume-proj-row">
                    <strong>{p.title}</strong>
                    <span className="font-mono">{p.year} · {p.category}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
