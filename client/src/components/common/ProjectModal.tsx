import { useEffect, useRef } from 'react';
import { Project } from '../../types';
import { X, ExternalLink, Github } from 'lucide-react';
import Badge from './Badge';
import Button from './Button';
import './ProjectModal.css';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

export default function ProjectModal({ project, onClose }: ProjectModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!project) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-project-title"
    >
      <div
        className="modal-container"
        ref={modalRef}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="modal-header">
          <div className="modal-meta">
            <span className="label-caps">{project.category}</span>
            <span className="modal-sep">/</span>
            <span className="font-mono modal-year">{project.year}</span>
          </div>

          <button
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close project modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Wide Two-Column Content */}
        <div className="modal-content-grid">
          {/* Modal Media */}
          <div className="modal-media">
            <div className="modal-media-frame">
              <img
                src={project.image}
                alt={project.title}
                className="modal-image"
              />
            </div>
          </div>

          {/* Modal Body */}
          <div className="modal-body">
            <div className="modal-details-top">
              <div className="modal-title-row">
                <h2 id="modal-project-title" className="modal-title font-serif">
                  {project.title}
                </h2>
                {project.metrics && (
                  <Badge variant="accent">{project.metrics}</Badge>
                )}
              </div>

              <p className="modal-tagline font-serif italic">
                {project.tagline}
              </p>

              <p className="modal-description">
                {project.description}
              </p>
            </div>

            <div className="modal-details-bottom">
              <div className="modal-tech-stack">
                <span className="label-caps">TECHNOLOGIES &amp; LIBRARIES</span>
                <div className="modal-tags">
                  {project.technologies.map((tech) => (
                    <span key={tech} className="modal-tag font-mono">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Links */}
              <div className="modal-actions">
                {project.liveUrl && (
                  <Button
                    as="a"
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="primary"
                    size="md"
                    icon={<ExternalLink size={14} />}
                  >
                    Launch Application
                  </Button>
                )}
                {project.githubUrl && (
                  <Button
                    as="a"
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="outline"
                    size="md"
                    icon={<Github size={14} />}
                  >
                    Inspect Source Code
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="md"
                  onClick={onClose}
                >
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
