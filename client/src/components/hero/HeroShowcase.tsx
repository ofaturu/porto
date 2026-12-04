import { useState } from 'react';
import { PortfolioConfig, Project } from '../../types';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import placeholderSvg from '../../assets/images/profile-placeholder.svg';
import './HeroShowcase.css';

interface HeroShowcaseProps {
  config: PortfolioConfig;
  projects: Project[];
  onSelectProject?: (project: Project) => void;
}

export default function HeroShowcase({
  config,
  projects,
  onSelectProject,
}: HeroShowcaseProps) {
  const [portraitError, setPortraitError] = useState(false);

  const showcaseProjects = (() => {
    const withOrbit = projects.filter((p) => p.orbit !== undefined);
    return (withOrbit.length > 0 ? withOrbit : projects).slice(0, 4);
  })();

  const [activeIndex, setActiveIndex] = useState(0);
  const safeIndex = activeIndex < showcaseProjects.length ? activeIndex : 0;
  const activeProject = showcaseProjects[safeIndex];

  const portraitSrc = config.profileImage || '/src/assets/images/profile.png';
  const coreSkills = config.skills[0]?.skills.slice(0, 4) || [];

  return (
    <div className="hero-showcase">
      {/* Left Column: Identity Dossier */}
      <aside className="hero-dossier">
        <div className="hero-dossier__top">
          <div className="hero-dossier__meta font-mono">
            <span>DOSSIER // 00</span>
            <span>{config.location.toUpperCase()}</span>
          </div>

          <div className="hero-dossier__frame">
            <img
              src={portraitError ? placeholderSvg : portraitSrc}
              alt={`${config.name} — ${config.role}`}
              className="hero-dossier__img"
              onError={() => setPortraitError(true)}
            />
            <span className="hero-dossier__badge label-caps">
              PORTRAIT // ARCHIVE
            </span>
          </div>
        </div>

        <div className="hero-dossier__info">
          <div className="hero-dossier__name-row">
            <h2 className="hero-dossier__name font-serif">{config.name}</h2>
            <span className="hero-dossier__loc font-mono">{config.location}</span>
          </div>
          <p className="hero-dossier__role">{config.role}</p>

          {coreSkills.length > 0 && (
            <div className="hero-dossier__skills">
              {coreSkills.map((skill) => (
                <span key={skill} className="hero-dossier__skill font-mono">
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>
      </aside>

      {/* Right Column: Interactive Project Stage */}
      {activeProject && (
        <section className="hero-stage" aria-label="Featured Project Showcase">
          {/* Stage Top Bar */}
          <div className="hero-stage__header">
            <div className="hero-stage__meta font-mono">
              <span className="hero-stage__num">
                {String(safeIndex + 1).padStart(2, '0')}
              </span>
              <span className="hero-stage__cat label-caps">
                {activeProject.category}
              </span>
              <span className="hero-stage__sep" aria-hidden="true">/</span>
              <span className="hero-stage__year">{activeProject.year}</span>
            </div>

            <div className="hero-stage__links">
              {activeProject.liveUrl && (
                <a
                  href={activeProject.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-stage__ext font-mono"
                  aria-label={`Open live demo of ${activeProject.title}`}
                >
                  <span>LIVE</span>
                  <ExternalLink size={12} />
                </a>
              )}
              <button
                type="button"
                className="hero-stage__case-btn"
                onClick={() => onSelectProject?.(activeProject)}
              >
                <span>Open Case Study</span>
                <ArrowUpRight size={14} />
              </button>
            </div>
          </div>

          {/* Active Project Preview Body */}
          <div className="hero-stage__body" key={activeProject.id}>
            <div
              className="hero-stage__media"
              onClick={() => onSelectProject?.(activeProject)}
              role="button"
              tabIndex={0}
              aria-label={`Inspect ${activeProject.title}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectProject?.(activeProject);
                }
              }}
            >
              <img
                src={activeProject.image}
                alt={activeProject.title}
                className="hero-stage__img"
              />
            </div>

            <div className="hero-stage__details">
              <h3 className="hero-stage__title font-serif">
                {activeProject.title}
              </h3>
              <p className="hero-stage__tagline">{activeProject.tagline}</p>
              <p className="hero-stage__desc">{activeProject.description}</p>

              <div className="hero-stage__tech">
                {activeProject.technologies.slice(0, 4).map((tech) => (
                  <span key={tech} className="hero-stage__chip font-mono">
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Project Selector Strip */}
          <div
            className="hero-stage__selector"
            role="tablist"
            aria-label="Select Featured Project"
          >
            {showcaseProjects.map((proj, idx) => {
              const isActive = idx === safeIndex;
              return (
                <button
                  key={proj.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`hero-stage__tab ${
                    isActive ? 'hero-stage__tab--active' : ''
                  }`}
                  onClick={() => setActiveIndex(idx)}
                >
                  <span className="hero-stage__tab-meta font-mono">
                    {String(idx + 1).padStart(2, '0')} · {proj.year}
                  </span>
                  <span className="hero-stage__tab-title">{proj.title}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
