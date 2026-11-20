import { Project, PortfolioConfig } from '../types';
import OrbitEngine from '../components/orbit/OrbitEngine';
import Button from '../components/common/Button';
import StatusIndicator from '../components/common/StatusIndicator';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import './HeroSection.css';

interface HeroSectionProps {
  config: PortfolioConfig;
  projects: Project[];
  onSelectProject?: (project: Project) => void;
}

export default function HeroSection({
  config,
  projects,
  onSelectProject,
}: HeroSectionProps) {
  const { hero, name, role, status } = config;

  return (
    <section className="hero-section" id="hero">
      <div className="site-container hero-container">
        {/* Top Eyebrow & Status */}
        <div className="hero-topbar">
          <span className="hero-eyebrow label-caps">{hero.eyebrow}</span>
          <StatusIndicator available={status.available} label={status.text} />
        </div>

        {/* Editorial Headline */}
        <div className="hero-heading-block">
          <h1 className="hero-headline font-serif">
            <span className="hero-headline__line1">{hero.headlinePart1}</span>
            <span className="hero-headline__line2">{hero.headlinePart2}</span>
          </h1>
        </div>

        {/* Orbit Engine Showcase Area */}
        <OrbitEngine
          projects={projects}
          name={name}
          role={role}
          profileImage={config.profileImage}
          onSelectProject={onSelectProject}
        />

        {/* Hero Footer: Supporting Description & Primary CTAs */}
        <div className="hero-footer">
          <p className="hero-description">{hero.description}</p>

          <div className="hero-actions">
            <Button
              as="a"
              href="#works"
              variant="primary"
              size="md"
              icon={<ArrowDown size={14} />}
            >
              {hero.ctaPrimary}
            </Button>
            <Button
              as="a"
              href="#contact"
              variant="outline"
              size="md"
              icon={<ArrowUpRight size={14} />}
            >
              {hero.ctaSecondary}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
