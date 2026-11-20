# Minimalist Orbiting Developer Portfolio

An art-directed, editorial developer portfolio featuring a signature mathematically-governed orbital project showcase engine around a central monochrome portrait.

Built with **React**, **TypeScript**, **Vite**, **Framer Motion**, and **Express.js**, designed around restraint, negative space, responsive editorial typography, and high-performance frontend engineering.

---

## Visual & Editorial Direction

- **Warm Monochromatic Palette**: Off-white background (`#F5F4F0`), near-black typography (`#161616`), muted text (`#6E6E6E`), and restrained architectural lines.
- **Editorial Typography**: Pairing serif headline display (`Instrument Serif`) with clean sans-serif interface type (`Plus Jakarta Sans`) using fluid `clamp()` sizing.
- **Orbital Showcase Engine**: Mathematically controlled ellipse trajectory $(x = r_x \cos\theta, y = r_y \sin\theta)$ with dynamic depth perspective, interactive hover slow-down/elevation, accessibility pause control, and automatic responsive collapse for mobile viewports.
- **Anti-Slop Craftsmanship**: Zero generic SaaS gradients, zero decorative meaningless progress bars (no "React 90%"), zero fake metrics, zero AI boilerplate copy.

---

## Architecture Overview

```
porto/
├── client/                     # Frontend Application (React + Vite + TypeScript)
│   ├── public/
│   │   └── images/projects/    # Architectural vector project thumbnails
│   ├── src/
│   │   ├── assets/images/      # Central portrait assets (profile.png)
│   │   ├── components/
│   │   │   ├── common/         # Button, Badge, StatusIndicator, SectionHeading, ProjectModal
│   │   │   ├── layout/         # Navbar, Footer
│   │   │   └── orbit/          # OrbitEngine, OrbitCard, CentralPortrait
│   │   ├── data/
│   │   │   ├── portfolioConfig.ts # Central identity, copy, skills, journey, contacts
│   │   │   └── projects.ts        # Central project registry with orbit parameters
│   │   ├── sections/           # HeroSection, WorksSection, AboutSection, ExpertiseSection, JourneySection, ContactSection
│   │   ├── styles/             # design-system.css, global.css
│   │   ├── types/              # Project, PortfolioConfig, OrbitConfig
│   │   ├── App.tsx             # Root application orchestrator
│   │   └── main.tsx            # DOM root
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts          # Vite proxy to Express API (/api -> :3000)
│
├── server/                     # Backend API (Node.js + Express + TypeScript)
│   ├── src/
│   │   ├── controllers/        # projectsController, contactController
│   │   ├── data/               # serverProjects data store
│   │   ├── middleware/         # logger, errorHandler
│   │   ├── routes/             # healthRoutes, projectsRoutes, contactRoutes
│   │   ├── app.ts              # Express configuration, CORS, JSON parser
│   │   └── server.ts           # HTTP server listener
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
├── package.json                # Root npm workspace configuration
├── .gitignore
├── README.md                   # Documentation
└── project_status.md           # Engineering progress & phase tracking
```

---

## Prerequisites

- **Node.js**: v18.0.0 or higher (Tested on Node v24.22.0)
- **npm**: v9.0.0 or higher (Tested on npm 11.6.2)

---

## Quickstart & Local Development

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Configuration
The server includes a pre-configured `.env` and `.env.example`:
```env
PORT=3000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### 3. Start Both Frontend & Backend Concurrently
From the workspace root:
```bash
npm run dev
```

This concurrently launches:
- **Client (Vite Dev Server)**: [http://localhost:5173](http://localhost:5173)
- **DataV Visual CMS Dashboard**: Click `[CMS_DASHBOARD]` at bottom-left of site, or open [http://localhost:5173/?admin=true](http://localhost:5173/?admin=true)
- **Server (Express API)**: [http://localhost:3000](http://localhost:3000)

Alternatively, run them in separate terminals:
```bash
# Terminal 1: Backend
npm run dev:server

# Terminal 2: Frontend
npm run dev:client
```

### 4. Build for Production
To typecheck and compile both backend and frontend:
```bash
npm run build
```

---

## API Endpoints

| Method | Endpoint | Description | Status Codes |
|---|---|---|---|
| `GET` | `/api/health` | Service health status, uptime, and timestamp | `200` |
| `GET` | `/api/projects` | Retrieves complete list of portfolio projects | `200` |
| `GET` | `/api/projects/:id` | Retrieves a single project case study by ID | `200`, `404` |
| `POST` | `/api/contact` | Validates and logs message inquiry submissions | `200`, `400` |

### Contact Endpoint Payload
```json
{
  "name": "Elena Rostova",
  "email": "elena@studio.design",
  "subject": "Full-Stack Project Collaboration",
  "message": "We would like to consult on architecture for an interactive simulation platform."
}
```

*Note: In local development, the endpoint validates format, email RFC pattern, and message bounds (10–3000 chars) and records the submission to server logs. Direct automated SMTP dispatch is intentionally disabled in local mode; visitors can also reach out directly via the configured email link.*

---

## How to Customize & Replace Assets

### 1. Replacing Your Portrait Image
1. Prepare your photo (grayscale or subtle monochrome recommended, natural proportions, clean crop).
2. Save it as `profile.png` inside:
   ```
   client/src/assets/images/profile.png
   ```
3. If no image is provided, `CentralPortrait.tsx` automatically falls back to the clean architectural placeholder `profile-placeholder.svg`.

### 2. Adding or Modifying Portfolio Projects
Open `client/src/data/projects.ts` (and mirror in `server/src/data/projectsData.ts`). Add a new object adhering to the `Project` interface:
```typescript
{
  id: 'project-custom',
  title: 'Your Project Name',
  tagline: 'Concise, intentional one-line summary',
  description: 'Detailed description explaining the technical architecture, challenges, and results.',
  category: 'Web App', // 'Web App' | 'Engineering' | 'Game Dev' | 'Creative Coding' | 'UI/UX'
  year: '2025',
  technologies: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
  image: '/images/projects/your-thumbnail.svg', // or .png / .webp
  featured: true,
  liveUrl: 'https://your-demo.com',
  githubUrl: 'https://github.com/your-username/repo',
  metrics: 'Sub-20ms P99 latency', // optional real metric
  orbit: { // optional: configure if this project should orbit in the Hero
    initialAngle: 1.2,
    radiusX: 400,
    radiusY: 250,
    speed: 0.07,
    cardWidth: 250,
    depth: 1.0,
  },
}
```

### 3. Adding Project Screenshots & Thumbnails
Place images in:
```
client/public/images/projects/
```
Reference them in `projects.ts` using the relative web path (e.g. `/images/projects/your-image.png`).

### 4. Customizing Personal Copy, Journey, & Social Profiles
Open `client/src/data/portfolioConfig.ts`:
- Update `name`, `role`, `location`, and availability status.
- Edit `hero.headlinePart1`, `hero.headlinePart2`, and `hero.description`.
- Customize `about.headline`, paragraphs, and core values.
- Update `skills` categories and list items.
- Update `journey` chronological milestones.
- Update `contact.email` and social profile links (GitHub, LinkedIn, Twitter).

---

## Accessibility & Performance Features

- **Keyboard Accessible**: All orbiting cards, filter pills, case study cards, and navigation elements support full `Tab`, `Enter`, and `Space` keyboard navigation with clear focus outlines.
- **`prefers-reduced-motion` Respect**: Automatically disables continuous orbital rotation for users with vestibular sensitivities, placing cards in an aesthetically balanced static constellation.
- **Manual Orbit Control**: Includes an accessible Pause/Resume button in the Hero section.
- **Responsive Layout**: Fluid breakpoints spanning 1920px, 1440px, 1024px, 768px, and 390px. On mobile (<768px), orbital motion smoothly collapses into an accessible touch-friendly preview reel preventing text overlap and horizontal overflow.
