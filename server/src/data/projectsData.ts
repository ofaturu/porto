export interface Project {
  id: string;
  title: string;
  tagline: string;
  description: string;
  category: 'Web App' | 'Engineering' | 'Game Dev' | 'Creative Coding' | 'UI/UX';
  year: string;
  technologies: string[];
  image: string;
  featured: boolean;
  liveUrl?: string;
  githubUrl?: string;
  metrics?: string;
  orbit?: {
    initialAngle: number;
    radiusX: number;
    radiusY: number;
    speed: number;
    cardWidth: number;
    depth: number;
  };
}

export const serverProjects: Project[] = [
  {
    id: 'project-aether',
    title: 'Aether Engine',
    tagline: 'Procedural Terrain & Atmospheric Simulation',
    description:
      'A real-time Unity 3D engine experiment featuring custom HLSL compute shaders for volumetric clouds, LOD heightmap generation, and dynamic atmospheric scattering.',
    category: 'Game Dev',
    year: '2024',
    technologies: ['Unity', 'C#', 'HLSL', 'Compute Shaders', 'URP'],
    image: '/images/projects/aether.svg',
    featured: true,
    githubUrl: 'https://github.com',
    metrics: 'Stable 60 FPS on mid-tier GPUs',
    orbit: {
      initialAngle: 0.15,
      radiusX: 420,
      radiusY: 260,
      speed: 0.08,
      cardWidth: 260,
      depth: 1.05,
    },
  },
  {
    id: 'project-chronicle',
    title: 'Chronicle Studio',
    tagline: 'Minimalist Markdown Workspace & Knowledge Base',
    description:
      'An offline-first desktop editorial workspace engineered with TypeScript, React, and local SQLite syncing. Focuses on typographic distraction-free writing and bidirectional linking.',
    category: 'Web App',
    year: '2024',
    technologies: ['React', 'TypeScript', 'Node.js', 'SQLite', 'Tailwind CSS'],
    image: '/images/projects/chronicle.svg',
    featured: true,
    liveUrl: 'https://example.com',
    githubUrl: 'https://github.com',
    metrics: 'Sub-15ms search across 10k notes',
    orbit: {
      initialAngle: 1.8,
      radiusX: 380,
      radiusY: 240,
      speed: 0.065,
      cardWidth: 240,
      depth: 0.95,
    },
  },
  {
    id: 'project-strata',
    title: 'Strata Audio DSP',
    tagline: 'Real-Time Spatial Audio Synthesizer',
    description:
      'A Web Audio API and WebGL interactive sound visualizer translating parametric noise fields into multi-channel spatialized ambient soundscapes.',
    category: 'Creative Coding',
    year: '2023',
    technologies: ['TypeScript', 'Web Audio API', 'Three.js', 'GLSL'],
    image: '/images/projects/strata.svg',
    featured: true,
    liveUrl: 'https://example.com',
    githubUrl: 'https://github.com',
    metrics: 'Low latency <12ms buffer stream',
    orbit: {
      initialAngle: 3.3,
      radiusX: 440,
      radiusY: 270,
      speed: 0.075,
      cardWidth: 250,
      depth: 1.0,
    },
  },
  {
    id: 'project-nexus',
    title: 'Nexus Data Pipeline',
    tagline: 'Event-Driven Telemetry Ingestion Service',
    description:
      'A high-throughput backend service engineered in Node.js and TypeScript handling concurrent batch telemetry payloads with Redis queue buffering and PostgreSQL partitioning.',
    category: 'Engineering',
    year: '2023',
    technologies: ['Node.js', 'Express', 'TypeScript', 'PostgreSQL', 'Redis', 'Docker'],
    image: '/images/projects/nexus.svg',
    featured: true,
    githubUrl: 'https://github.com',
    metrics: 'Processes 4,500 req/sec benchmarked',
    orbit: {
      initialAngle: 4.8,
      radiusX: 390,
      radiusY: 250,
      speed: 0.07,
      cardWidth: 230,
      depth: 0.9,
    },
  },
  {
    id: 'project-lumina',
    title: 'Lumina Design System',
    tagline: 'Accessible Editorial Component Architecture',
    description:
      'A comprehensive token-based design library for high-density content platforms, including strict keyboard focus management, fluid typography, and dark-mode tokens.',
    category: 'UI/UX',
    year: '2024',
    technologies: ['React', 'TypeScript', 'CSS Modules', 'Figma', 'Storybook'],
    image: '/images/projects/lumina.svg',
    featured: false,
    liveUrl: 'https://example.com',
    githubUrl: 'https://github.com',
  },
  {
    id: 'project-orbit-physics',
    title: 'Orbital Mechanics 2D',
    tagline: 'N-Body Gravity & Trajectory Playground',
    description:
      'An educational physics sandbox built using custom Runge-Kutta numerical integration to simulate planetary orbits, lagrange points, and gravitational slingshots.',
    category: 'Creative Coding',
    year: '2023',
    technologies: ['Canvas API', 'TypeScript', 'Math', 'Physics'],
    image: '/images/projects/orbital.svg',
    featured: false,
    liveUrl: 'https://example.com',
    githubUrl: 'https://github.com',
  },
];
