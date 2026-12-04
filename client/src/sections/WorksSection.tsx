import { useState, useMemo } from 'react';
import { Project } from '../types';
import SectionHeading from '../components/common/SectionHeading';
import Badge from '../components/common/Badge';
import { ArrowUpRight, Github, ExternalLink, Search } from 'lucide-react';
import './WorksSection.css';

interface WorksSectionProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
}

const isRealUrl = (url?: string) =>
  Boolean(url && !url.includes('example.com') && url !== 'https://github.com');

export default function WorksSection({
  projects,
  onSelectProject,
}: WorksSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories = useMemo(() => {
    const list: string[] = ['All'];
    projects.forEach((p) => {
      if (!list.includes(p.category)) {
        list.push(p.category);
      }
    });
    return list;
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      const catMatch = selectedCategory === 'All' || p.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.technologies.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [projects, selectedCategory, searchQuery]);

  return (
    <section className="works-section section-spacing" id="works">
      <div className="site-container">
        {/* Section Heading & Controls */}
        <div className="works-header-wrap">
          <SectionHeading
            index="01"
            category="INDEX"
            title="Selected Works"
            description="Browse the complete visual catalog. Click any card for the full specification and breakdown."
          />

          <div className="works-controls">
            {/* Search by title or tech */}
            <div className="works-search-wrap">
              <Search size={13} className="works-search-icon" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by tech or title..."
                className="works-search-input font-mono"
                aria-label="Filter projects by technology or title"
              />
            </div>

            {/* Category Filter Pills */}
            <div className="works-filters" role="tablist" aria-label="Filter projects by category">
              {categories.map((cat) => (
                <button
                  key={cat}
                  role="tab"
                  aria-selected={selectedCategory === cat}
                  className={`works-filter-btn ${selectedCategory === cat ? 'works-filter-btn--active' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Visual Project Grid */}
        {filteredProjects.length === 0 ? (
          <div className="works-empty font-mono">
            No projects match &ldquo;{searchQuery}&rdquo;.
          </div>
        ) : (
          <div className="works-grid">
            {filteredProjects.map((project, idx) => {
              const projectNumber = String(idx + 1).padStart(2, '0');
              const hasLive = isRealUrl(project.liveUrl);
              const hasGithub = isRealUrl(project.githubUrl);

              return (
                <article
                  key={project.id}
                  className="works-card"
                  onClick={() => onSelectProject(project)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectProject(project);
                    }
                  }}
                >
                  {/* Visual Thumbnail Preserved */}
                  <div className="works-card__media">
                    <img
                      src={project.image}
                      alt={project.title}
                      className="works-card__image"
                      loading="lazy"
                    />
                    <div className="works-card__hover-curtain">
                      <span className="works-card__hover-cta font-mono">
                        <span>INSPECT CASE</span>
                        <ArrowUpRight size={14} />
                      </span>
                    </div>
                  </div>

                  {/* Concise Card Content */}
                  <div className="works-card__content">
                    <div>
                      <div className="works-card__meta">
                        <span className="works-card__num font-mono">{projectNumber}</span>
                        <span className="works-card__sep">/</span>
                        <Badge variant="subtle">{project.category}</Badge>
                        <span className="works-card__year font-mono">{project.year}</span>
                      </div>

                      <h3 className="works-card__title font-serif">
                        <span>{project.title}</span>
                        <ArrowUpRight className="works-card__arrow" size={18} />
                      </h3>

                      <p className="works-card__desc">{project.tagline}</p>
                    </div>

                    {/* Technology Tags & Real Links */}
                    <div className="works-card__footer">
                      <div className="works-card__tech">
                        {project.technologies.slice(0, 4).map((tech) => (
                          <span key={tech} className="works-card__tag font-mono">
                            {tech}
                          </span>
                        ))}
                      </div>

                      {(hasLive || hasGithub) && (
                        <div className="works-card__links" onClick={(e) => e.stopPropagation()}>
                          {hasLive && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="works-card__icon-link"
                              aria-label={`External live demo for ${project.title}`}
                            >
                              <ExternalLink size={14} />
                            </a>
                          )}
                          {hasGithub && (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="works-card__icon-link"
                              aria-label={`GitHub repository for ${project.title}`}
                            >
                              <Github size={14} />
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
