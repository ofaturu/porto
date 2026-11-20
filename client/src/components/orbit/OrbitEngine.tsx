import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Project } from '../../types';
import CentralPortrait from './CentralPortrait';
import OrbitCard from './OrbitCard';
import { Pause, Play } from 'lucide-react';
import './OrbitEngine.css';

interface OrbitEngineProps {
  projects: Project[];
  name: string;
  role: string;
  profileImage?: string;
  onSelectProject?: (project: Project) => void;
}

export default function OrbitEngine({
  projects,
  name,
  role,
  profileImage,
  onSelectProject,
}: OrbitEngineProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Filter projects with orbit configs
  const orbitProjects = useMemo(() => {
    return projects.filter((p) => p.orbit !== undefined);
  }, [projects]);

  // Track angles state
  const anglesRef = useRef<number[]>(
    orbitProjects.map((p) => p.orbit?.initialAngle ?? 0)
  );

  const [cardPositions, setCardPositions] = useState<
    { id: string; x: number; y: number; depth: number }[]
  >([]);

  // Check viewport and reduced motion
  useEffect(() => {
    const checkViewport = () => {
      setIsMobile(window.innerWidth < 768);
    };

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(motionQuery.matches);

    const handleMotionChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    checkViewport();
    window.addEventListener('resize', checkViewport);
    motionQuery.addEventListener('change', handleMotionChange);

    return () => {
      window.removeEventListener('resize', checkViewport);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  // Responsive scale factor for radii
  const getResponsiveRadiusScale = useCallback(() => {
    if (typeof window === 'undefined') return 1;
    const w = window.innerWidth;
    if (w >= 1440) return 1.05;
    if (w >= 1200) return 0.95;
    if (w >= 1024) return 0.82;
    if (w >= 850) return 0.72;
    return 0.62;
  }, []);

  // Animation frame loop
  useEffect(() => {
    if (isMobile || prefersReducedMotion) {
      // In reduced motion or static mode, calculate fixed positions
      const scale = getResponsiveRadiusScale();
      const staticPositions = orbitProjects.map((p, idx) => {
        const baseAngle = p.orbit?.initialAngle ?? (idx * (2 * Math.PI)) / orbitProjects.length;
        const rx = (p.orbit?.radiusX ?? 380) * scale;
        const ry = (p.orbit?.radiusY ?? 240) * scale;
        const x = Math.cos(baseAngle) * rx;
        const y = Math.sin(baseAngle) * ry;
        const depth = 0.9 + 0.2 * ((Math.sin(baseAngle) + 1) / 2);
        return { id: p.id, x, y, depth };
      });
      setCardPositions(staticPositions);
      return;
    }

    let lastTime = performance.now();
    let animationFrameId: number;

    const tick = (currentTime: number) => {
      const delta = (currentTime - lastTime) / 1000;
      lastTime = currentTime;

      // When a card is hovered or paused, slow down to gentle 12% drift or stop completely if manually paused
      const speedMultiplier = isPaused ? 0 : hoveredId ? 0.12 : 1;
      const radiusScale = getResponsiveRadiusScale();

      const newPositions = orbitProjects.map((project, idx) => {
        const orbit = project.orbit!;
        // Update angle
        anglesRef.current[idx] =
          (anglesRef.current[idx] + orbit.speed * speedMultiplier * delta) %
          (2 * Math.PI);

        const currentAngle = anglesRef.current[idx];
        const rx = orbit.radiusX * radiusScale;
        const ry = orbit.radiusY * radiusScale;

        const x = Math.cos(currentAngle) * rx;
        const y = Math.sin(currentAngle) * ry;

        // Depth perspective: higher sin(angle) means closer in foreground (bottom of orbit)
        const depth = 0.9 + 0.22 * ((Math.sin(currentAngle) + 1) / 2);

        return {
          id: project.id,
          x,
          y,
          depth,
        };
      });

      setCardPositions(newPositions);
      animationFrameId = requestAnimationFrame(tick);
    };

    animationFrameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [
    isMobile,
    prefersReducedMotion,
    isPaused,
    hoveredId,
    orbitProjects,
    getResponsiveRadiusScale,
  ]);

  return (
    <div className="orbit-engine" ref={containerRef}>
      {/* Background Architectural Orbital Guide Tracks */}
      <div className="orbit-engine__tracks" aria-hidden="true">
        <div className="orbit-track orbit-track--outer" />
        <div className="orbit-track orbit-track--inner" />
        <div className="orbit-track__crosshair-x" />
        <div className="orbit-track__crosshair-y" />
      </div>

      {/* Central Portrait Visual Anchor */}
      <CentralPortrait name={name} role={role} image={profileImage} />

      {/* Orbiting Cards: Desktop & Tablet Mode */}
      {!isMobile && (
        <div className="orbit-engine__orbit-layer">
          {orbitProjects.map((project) => {
            const pos = cardPositions.find((p) => p.id === project.id) || {
              x: 0,
              y: 0,
              depth: 1,
            };

            return (
              <OrbitCard
                key={project.id}
                project={project}
                x={pos.x}
                y={pos.y}
                depth={pos.depth}
                isHovered={hoveredId === project.id}
                onHoverStart={() => setHoveredId(project.id)}
                onHoverEnd={() => setHoveredId(null)}
                onSelectProject={onSelectProject}
              />
            );
          })}
        </div>
      )}

      {/* Mobile Editorial Showcase Grid / Reel */}
      {isMobile && (
        <div className="orbit-engine__mobile-reel">
          <div className="orbit-engine__mobile-reel-header">
            <span className="label-caps">FEATURED WORK PREVIEWS</span>
          </div>
          <div className="orbit-engine__mobile-cards">
            {orbitProjects.map((project) => (
              <div
                key={project.id}
                className="orbit-mobile-card"
                onClick={() => onSelectProject?.(project)}
                role="button"
                tabIndex={0}
              >
                <div className="orbit-mobile-card__thumb">
                  <img src={project.image} alt={project.title} />
                </div>
                <div className="orbit-mobile-card__info">
                  <span className="label-caps">{project.category}</span>
                  <h4 className="font-serif">{project.title}</h4>
                  <p>{project.tagline}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Orbit Control Indicator for Accessibility */}
      {!isMobile && !prefersReducedMotion && (
        <button
          className="orbit-engine__pause-toggle"
          onClick={() => setIsPaused(!isPaused)}
          aria-label={isPaused ? 'Resume orbital animation' : 'Pause orbital animation'}
          title={isPaused ? 'Resume orbital animation' : 'Pause orbital animation'}
        >
          {isPaused ? <Play size={12} /> : <Pause size={12} />}
          <span className="font-mono">{isPaused ? 'RESUME' : 'PAUSE'}</span>
        </button>
      )}
    </div>
  );
}
