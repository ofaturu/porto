import { Fragment, useEffect, useState } from 'react';
import { Project, PortfolioConfig } from '../types';
import HeroShowcase from '../components/hero/HeroShowcase';
import Button from '../components/common/Button';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import './HeroSection.css';

interface HeroSectionProps {
  config: PortfolioConfig;
  projects: Project[];
  onSelectProject?: (project: Project) => void;
}

function renderSmoothWords(text: string, visibleCount: number) {
  const words = text.split(' ');
  let charOffset = 0;

  return words.map((word, wIdx) => {
    const startIdx = charOffset;
    const wordChars = [...word];
    charOffset += wordChars.length + (wIdx < words.length - 1 ? 1 : 0);

    if (visibleCount <= startIdx) {
      return null;
    }

    const revealedInWord = Math.min(wordChars.length, visibleCount - startIdx);
    const hasTrailingSpace =
      wIdx < words.length - 1 && visibleCount > startIdx + wordChars.length;

    return (
      <Fragment key={`${wIdx}-${word}`}>
        <span className="hero-type-word">
          {wordChars.slice(0, revealedInWord).map((ch, cIdx) => (
            <span key={cIdx} className="hero-type-char">
              {ch}
            </span>
          ))}
        </span>
        {hasTrailingSpace ? ' ' : null}
      </Fragment>
    );
  });
}

export default function HeroSection({
  config,
  projects,
  onSelectProject,
}: HeroSectionProps) {
  const { hero } = config;
  const line1 = hero.headlinePart1;
  const line2 = hero.headlinePart2;

  const [typedLine1Count, setTypedLine1Count] = useState(0);
  const [typedLine2Count, setTypedLine2Count] = useState(0);
  const [activeLine, setActiveLine] = useState<1 | 2>(1);
  const [typingDone, setTypingDone] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setTypedLine1Count(line1.length);
      setTypedLine2Count(line2.length);
      setActiveLine(2);
      setTypingDone(true);
      return;
    }

    setTypedLine1Count(0);
    setTypedLine2Count(0);
    setActiveLine(1);
    setTypingDone(false);

    const timers: number[] = [];
    const baseDelay = 34;
    let elapsed = 140;

    // Schedule Line 1 characters
    const chars1 = [...line1];
    chars1.forEach((ch, idx) => {
      const step = ch === ' ' ? baseDelay * 0.65 : baseDelay;
      elapsed += step;
      timers.push(
        window.setTimeout(() => {
          setTypedLine1Count(idx + 1);
        }, elapsed)
      );
    });

    // Natural breath pause before Line 2
    elapsed += 240;
    timers.push(
      window.setTimeout(() => {
        setActiveLine(2);
      }, elapsed)
    );

    // Schedule Line 2 characters
    const chars2 = [...line2];
    chars2.forEach((ch, idx) => {
      const extraPause = ch === '&' ? 85 : 0;
      const step = (ch === ' ' ? baseDelay * 0.7 : baseDelay) + extraPause;
      elapsed += step;
      timers.push(
        window.setTimeout(() => {
          setTypedLine2Count(idx + 1);
        }, elapsed)
      );
    });

    timers.push(
      window.setTimeout(() => {
        setTypingDone(true);
      }, elapsed + 300)
    );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [line1, line2]);

  return (
    <section className="hero-section" id="hero">
      <div className="site-container hero-container">
        {/* Editorial Headline with Gaya A Smooth Fade-Type */}
        <div className="hero-heading-block">
          <h1
            className="hero-headline font-serif"
            aria-label={`${line1} ${line2}`}
          >
            <span className="hero-headline__line1" aria-hidden="true">
              {renderSmoothWords(line1, typedLine1Count)}
              {activeLine === 1 && <span className="hero-type-caret" />}
            </span>
            <span className="hero-headline__line2" aria-hidden="true">
              {renderSmoothWords(line2, typedLine2Count)}
              {activeLine === 2 && (
                <span
                  className={`hero-type-caret ${
                    typingDone ? 'hero-type-caret--done' : ''
                  }`}
                />
              )}
            </span>
          </h1>
        </div>

        {/* UI 1: Split Editorial Dossier & Interactive Project Stage */}
        <HeroShowcase
          config={config}
          projects={projects}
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
