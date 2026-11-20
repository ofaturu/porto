import { useState, useMemo } from 'react';
import { Project } from '../types';
import SectionHeading from '../components/common/SectionHeading';
import Badge from '../components/common/Badge';
import { ArrowUpRight, Github, ExternalLink } from 'lucide-react';
import './WorksSection.css';

interface WorksSectionProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
}

export default function WorksSection({
  projects,
  onSelectProject,
}: WorksSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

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
    if (selectedCategory === 'All') return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  return (
    <section className="works-section section-spacing" id="works">
      <div className="site-container">
        {/* Section Heading */}
        <div className="works-header-wrap">
          <SectionHeading
            index="01"
            category="INDEX"
            title="Selected Works"
            description="Engineering software architectures, game systems, and creative experiments built with technical rigor."
          />

          {/* Filter Pills */}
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

        {/* Editorial Asymmetric Project Grid */}
        <div className="works-grid">
          {filteredProjects.map((project, idx) => {
            const isWide = idx % 3 === 0;
            const projectNumber = String(idx + 1).padStart(2, '0');

            return (
              <article
                key={project.id}
                className={`works-card ${isWide ? 'works-card--featured' : ''}`}
                onClick={() => onSelectProject(project)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onSelectProject(project);
                }}
              >
                {/* Visual Thumbnail */}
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

                {/* Content */}
                <div className="works-card__content">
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

                  <p className="works-card__desc">{project.description}</p>

                  {/* Technology Tags & Metrics */}
                  <div className="works-card__footer">
                    <div className="works-card__tech">
                      {project.technologies.map((tech) => (
                        <span key={tech} className="works-card__tag font-mono">
                          {tech}
                        </span>
                      ))}
                    </div>

                    {project.metrics && (
                      <span className="works-card__metric font-mono">
                        {project.metrics}
                      </span>
                    )}

                    <div className="works-card__links" onClick={(e) => e.stopPropagation()}>
                      {project.liveUrl && (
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
                      {project.githubUrl && (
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
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
