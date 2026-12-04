import { PortfolioConfig } from '../types';
import SectionHeading from '../components/common/SectionHeading';
import Button from '../components/common/Button';
import { FileText } from 'lucide-react';
import './AboutSection.css';

interface AboutSectionProps {
  about: PortfolioConfig['about'];
  skills: PortfolioConfig['skills'];
  onOpenResume: () => void;
}

export default function AboutSection({
  about,
  skills,
  onOpenResume,
}: AboutSectionProps) {
  return (
    <section className="about-section section-spacing" id="about">
      <div className="site-container">
        <div className="about-header-row">
          <SectionHeading
            index="02"
            category="PROFILE & STACK"
            title="About & Technical Expertise"
          />

          <Button
            variant="outline"
            size="sm"
            icon={<FileText size={13} />}
            onClick={onOpenResume}
          >
            Quick Resume / CV
          </Button>
        </div>

        {/* Consolidated 2-Column Layout: Philosophy Left, Toolchain Right */}
        <div className="about-unified-grid">
          {/* Left Column: Statement, Core Bio, Values */}
          <div className="about-bio-col">
            <h3 className="about-statement font-serif">
              &ldquo;{about.headline}&rdquo;
            </h3>

            <div className="about-content-col">
              {about.paragraphs.slice(0, 2).map((p, idx) => (
                <p key={idx} className="about-paragraph">
                  {p}
                </p>
              ))}
            </div>

            <div className="about-values-compact">
              {about.values.map((val, idx) => (
                <div key={val.title} className="about-value-item">
                  <div className="about-value-item__header">
                    <span className="about-value-item__num font-mono">0{idx + 1}</span>
                    <h4 className="about-value-item__title font-serif">{val.title}</h4>
                  </div>
                  <p className="about-value-item__desc">{val.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Technical Expertise Stack */}
          <div className="about-stack-col" id="expertise">
            <div className="about-stack-grid">
              {skills.map((group, idx) => (
                <div key={group.category} className="expertise-card">
                  <div className="expertise-card__header">
                    <span className="expertise-card__num font-mono">
                      [{String(idx + 1).padStart(2, '0')}]
                    </span>
                    <h4 className="expertise-card__category font-serif">
                      {group.category}
                    </h4>
                  </div>

                  <ul className="expertise-list" aria-label={`Skills in ${group.category}`}>
                    {group.skills.map((skill) => (
                      <li key={skill} className="expertise-list__item">
                        <span className="expertise-list__bullet font-mono">+</span>
                        <span className="expertise-list__name">{skill}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
