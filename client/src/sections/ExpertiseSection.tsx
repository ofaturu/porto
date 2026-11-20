import { PortfolioConfig } from '../types';
import SectionHeading from '../components/common/SectionHeading';
import './ExpertiseSection.css';

interface ExpertiseSectionProps {
  skills: PortfolioConfig['skills'];
}

export default function ExpertiseSection({ skills }: ExpertiseSectionProps) {
  return (
    <section className="expertise-section section-spacing" id="expertise">
      <div className="site-container">
        <SectionHeading
          index="03"
          category="TOOLCHAIN"
          title="Technical Expertise"
          description="Disciplined stack of production frameworks, rendering pipelines, and backend infrastructure."
        />

        <div className="expertise-grid">
          {skills.map((group, idx) => (
            <div key={group.category} className="expertise-card">
              <div className="expertise-card__header">
                <span className="expertise-card__num font-mono">
                  [{String(idx + 1).padStart(2, '0')}]
                </span>
                <h3 className="expertise-card__category font-serif">
                  {group.category}
                </h3>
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
    </section>
  );
}
