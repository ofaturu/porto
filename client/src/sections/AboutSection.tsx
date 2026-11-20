import { PortfolioConfig } from '../types';
import SectionHeading from '../components/common/SectionHeading';
import './AboutSection.css';

interface AboutSectionProps {
  about: PortfolioConfig['about'];
  role: string;
}

export default function AboutSection({ about }: AboutSectionProps) {
  return (
    <section className="about-section section-spacing" id="about">
      <div className="site-container">
        <SectionHeading
          index="02"
          category="BACKGROUND"
          title="About & Philosophy"
        />

        <div className="about-editorial-grid">
          {/* Big Editorial Statement */}
          <div className="about-statement-col">
            <h3 className="about-statement font-serif">
              "{about.headline}"
            </h3>
          </div>

          {/* Body Paragraphs */}
          <div className="about-content-col">
            {about.paragraphs.map((p, idx) => (
              <p key={idx} className="about-paragraph">
                {p}
              </p>
            ))}

            <div className="about-signature">
              <span className="label-caps">CRAFT MANIFESTO</span>
              <p className="font-mono about-signature__text">
                RESTRAINT &gt; NOISE // PURPOSE &gt; DECORATION
              </p>
            </div>
          </div>
        </div>

        {/* 3 Core Values Grid */}
        <div className="about-values-grid">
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
    </section>
  );
}
