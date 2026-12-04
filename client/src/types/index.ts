export type ProjectCategory =
  | 'Web App'
  | 'Engineering'
  | 'Game Dev'
  | 'Creative Coding'
  | 'UI/UX';

export interface OrbitConfig {
  initialAngle: number; // in radians (0 to 2*PI)
  radiusX: number;      // horizontal orbital radius in px
  radiusY: number;      // vertical orbital radius in px
  speed: number;        // radians per second (can be positive or negative)
  cardWidth: number;    // card width in px
  depth: number;        // scale & z-index modifier (e.g. 0.85 to 1.1)
}

export interface Project {
  id: string;
  title: string;
  tagline: string;
  description: string;
  category: ProjectCategory;
  year: string;
  technologies: string[];
  image: string;
  featured: boolean;
  liveUrl?: string;
  githubUrl?: string;
  metrics?: string; // Optional real measurable note, e.g. "60 FPS in WebGL"
  orbit?: OrbitConfig;
}

export interface SocialLinks {
  email: string;
  github: string;
  linkedin: string;
  twitter?: string;
  instagram?: string;
}

export interface JourneyMilestone {
  year: string;
  title: string;
  role: string;
  description: string;
  tags?: string[];
}

export interface PortfolioConfig {
  name: string;
  role: string;
  location: string;
  profileImage?: string;
  status: {
    available: boolean;
    text: string;
  };
  hero: {
    eyebrow: string;
    headlinePart1: string;
    headlinePart2: string;
    description: string;
    ctaPrimary: string;
    ctaSecondary: string;
  };
  about: {
    headline: string;
    paragraphs: string[];
    values: { title: string; description: string }[];
  };
  skills: {
    category: string;
    skills: string[];
  }[];
  journey: JourneyMilestone[];
  contact: {
    headline: string;
    subheadline: string;
    email: string;
    social: SocialLinks;
  };
}
