import { JourneyMilestone } from '../types';
import SectionHeading from '../components/common/SectionHeading';
import './JourneySection.css';

interface JourneySectionProps {
  journey: JourneyMilestone[];
}

export default function JourneySection({ journey }: JourneySectionProps) {
  return (
    <section className="journey-section section-spacing" id="journey">
      <div className="site-container">
        <SectionHeading
          index="03"
          category="CHRONOLOGY"
          title="Development Journey"
          description="A chronological progression through software design, real-time graphics, and systems architecture."
        />

        <div className="journey-timeline">
          {journey.map((item, idx) => (
            <div key={item.title + idx} className="journey-item">
              {/* Year Column */}
              <div className="journey-item__time-col">
                <span className="journey-item__year font-mono">{item.year}</span>
                <span className="journey-item__node" aria-hidden="true" />
              </div>

              {/* Content Column */}
              <div className="journey-item__content-col">
                <div className="journey-item__header">
                  <h3 className="journey-item__title font-serif">{item.title}</h3>
                  <span className="journey-item__role label-caps">{item.role}</span>
                </div>

                <p className="journey-item__desc">{item.description}</p>

                {item.tags && (
                  <div className="journey-item__tags">
                    {item.tags.map((tag) => (
                      <span key={tag} className="journey-item__tag font-mono">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
