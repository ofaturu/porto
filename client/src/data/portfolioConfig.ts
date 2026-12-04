import { PortfolioConfig } from "../types";

export const portfolioConfig: PortfolioConfig = {
  name: "Ofaturu",
  role: "Creative Developer & Software Engineer",
  location: "Indonesia",
  profileImage: "/uploads/profile-1795107042861.png",
  status: {
    available: true,
    text: "Available for Select Projects & Roles",
  },
  hero: {
    eyebrow: "Autonomous Developer & Creative Technologist",
    headlinePart1: "Building digital experiences",
    headlinePart2: "with purpose & precision.",
    description:
      "Bridging design systems, distributed backend logic, and interactive 3D simulations. Dedicated to clean architecture and art-directed interfaces.",
    ctaPrimary: "Explore Selected Work",
    ctaSecondary: "Get in Touch",
  },
  about: {
    headline:
      "Crafting thoughtful digital tools where architecture meets tactile visual design.",
    paragraphs: [
      "I am an independent developer focused on the intersection of robust backend engineering, responsive frontend design systems, and real-time interactive simulations.",
      "Rather than relying on generic templates or superfluous decorative bloat, my approach prioritizes visual hierarchy, editorial restraint, and solid engineering foundations. Every interaction must serve an intentional purpose.",
      "When not building full-stack web applications, I experiment with Unity game engines, shader programming, and algorithmic design pipelines.",
    ],
    values: [
      {
        title: "Architectural Restraint",
        description:
          "Writing maintainable, purposeful code rather than accumulating unnecessary layers of abstraction.",
      },
      {
        title: "Art-Directed Interfaces",
        description:
          "Designing cohesive typographic rhythms, intentional negative space, and tactility over boilerplate UI.",
      },
      {
        title: "Full-Stack Fluidity",
        description:
          "Bridging relational database modeling, performant APIs, and interactive client-side engines seamlessly.",
      },
    ],
  },
  skills: [
    {
      category: "Frontend Engineering",
      skills: [
        "React",
        "TypeScript",
        "Next.js",
        "Vite",
        "Framer Motion",
        "Tailwind CSS",
        "HTML5 / CSS3",
      ],
    },
    {
      category: "Backend & Systems",
      skills: [
        "Node.js",
        "Express",
        "PostgreSQL",
        "RESTful APIs",
        "System Architecture",
        "Docker",
      ],
    },
    {
      category: "Creative & Game Tech",
      skills: [
        "Unity (C#)",
        "GLSL / Shaders",
        "Three.js / WebGL",
        "Figma",
        "Game Physics",
        "Interactive Audio",
      ],
    },
    {
      category: "Tools & Workflow",
      skills: [
        "Git / GitHub",
        "Linux",
        "Vim / Neovim",
        "CI/CD Pipelines",
        "Performance Profiling",
      ],
    },
  ],
  journey: [
    {
      year: "2024 - Present",
      title: "Full-Stack & Creative Engineering",
      role: "Independent Development & Client Projects",
      description:
        "Architecting custom web applications, exploring real-time graphics pipelines, and designing bespoke editorial digital experiences.",
      tags: ["TypeScript", "Express", "React", "WebGL"],
    },
    {
      year: "2023 - 2024",
      title: "Interactive Systems & Game Development",
      role: "Unity & C# Simulation Projects",
      description:
        "Engineered custom gameplay mechanics, spatial audio implementations, and optimized asset pipelines for desktop and mobile interactive builds.",
      tags: ["Unity", "C#", "HLSL", "Physics"],
    },
    {
      year: "2022 - 2023",
      title: "Foundational Software Engineering",
      role: "Web Systems & Academic Projects",
      description:
        "Developed data-driven web platforms, REST APIs, and database schemas with an emphasis on clean architecture and test coverage.",
      tags: ["Node.js", "PostgreSQL", "JavaScript"],
    },
  ],
  contact: {
    headline: "Have an idea? Let's build something memorable.",
    subheadline:
      "Currently considering freelance collaborations, technical consulting, and innovative product engineering opportunities.",
    email: "ofaturu@gmail.com",
    social: {
      email: "mailto:ofaturu@gmail.com",
      github: "https://github.com/ofaturu",
      linkedin: "https://www.linkedin.com/in/faturu",
      instagram: "https://instagram.com/ofaturu",
    },
  },
};
