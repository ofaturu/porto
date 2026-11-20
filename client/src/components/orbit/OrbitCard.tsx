import React, { useRef } from 'react';
import { Project } from '../../types';
import { ExternalLink, ArrowUpRight } from 'lucide-react';
import './OrbitCard.css';

interface OrbitCardProps {
  project: Project;
  x: number;
  y: number;
  depth: number;
  isHovered: boolean;
  onHoverStart: () => void;
  onHoverEnd: () => void;
  onSelectProject?: (project: Project) => void;
}

export default function OrbitCard({
  project,
  x,
  y,
  depth,
  isHovered,
  onHoverStart,
  onHoverEnd,
  onSelectProject,
}: OrbitCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const zIndex = isHovered ? 60 : Math.round(depth * 25);
  const scale = isHovered ? 1.06 : depth;
  const opacity = isHovered ? 1 : Math.max(0.85, depth * 0.95);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelectProject?.(project);
    }
  };

  return (
    <div
      ref={cardRef}
      className={`orbit-card ${isHovered ? 'orbit-card--hovered' : ''}`}
      style={{
        transform: `translate3d(${x}px, ${y}px, 0px) scale(${scale})`,
        zIndex,
        opacity,
      }}
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
      onFocus={onHoverStart}
      onBlur={onHoverEnd}
      tabIndex={0}
      role="button"
      aria-label={`View ${project.title} - ${project.category}`}
      onKeyDown={handleKeyDown}
      onClick={() => onSelectProject?.(project)}
    >
      <div className="orbit-card__glass">
        {/* Card Header */}
        <div className="orbit-card__header">
          <div className="orbit-card__meta">
            <span className="orbit-card__category label-caps">{project.category}</span>
            <span className="orbit-card__year font-mono">{project.year}</span>
          </div>
          <div className="orbit-card__action-icon" aria-hidden="true">
            <ArrowUpRight size={13} strokeWidth={2} />
          </div>
        </div>

        {/* Thumbnail Preview */}
        <div className="orbit-card__thumb">
          <img
            src={project.image}
            alt={project.title}
            className="orbit-card__img"
            loading="lazy"
          />
        </div>

        {/* Card Content */}
        <div className="orbit-card__body">
          <h3 className="orbit-card__title font-serif">{project.title}</h3>
          <p className="orbit-card__tagline">{project.tagline}</p>
        </div>

        {/* Interactive expanded metadata visible on hover / focus */}
        <div className="orbit-card__footer">
          <div className="orbit-card__tech">
            {project.technologies.slice(0, 3).map((tech) => (
              <span key={tech} className="orbit-card__tech-tag font-mono">
                {tech}
              </span>
            ))}
          </div>

          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="orbit-card__link"
              onClick={(e) => e.stopPropagation()}
              aria-label={`Open live demo of ${project.title}`}
            >
              <ExternalLink size={12} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
