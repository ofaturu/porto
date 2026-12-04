# Ofaturu — Editorial Developer Portfolio & Studio CMS

![React](https://img.shields.io/badge/React-18-161616?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-161616?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5.4-161616?style=flat-square&logo=vite&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.21-161616?style=flat-square&logo=express&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-5e6b52?style=flat-square)

An art-directed, minimalist developer portfolio paired with a built-in **Portfolio Studio CMS** for local content and asset authoring.

Built with **React 18**, **TypeScript**, **Vite**, and **Express.js**, focused on typographic clarity, zero-clutter layout, and responsive full-stack engineering.

---

## Key Features

### Public Portfolio Experience
- **Split Editorial Hero & Interactive Stage (`HeroShowcase`)**: Pairs a monochrome profile dossier (`PORTRAIT // ARCHIVE`) with an interactive featured project stage—zero overlap between portrait, project cards, and headline.
- **Smooth Fade-Type Headline**: Sequential per-character editorial reveal with natural pacing and `prefers-reduced-motion` support.
- **Selected Works with Visual Catalog & Instant Filter**: Filter projects by category or search by technology/title, keeping project imagery front and center.
- **Wide Two-Column Case Study Modal**: Landscape split layout (`1080px`) displaying project media alongside full specifications, tech stack, and links without vertical scroll on desktop.
- **Unified Profile & Technical Stack**: Consolidated `About & Technical Expertise` section pairing engineering philosophy with categorized toolchains.
- **Command Palette (`Ctrl + K` / `⌘K`)**: Instant keyboard navigation across sections, projects, quick email copy, and resume preview.
- **Quick Resume / Print-to-PDF Modal**: One-click 1-page CV synced directly with portfolio configuration and styled for clean browser printing.
- **1-Click Copy Email & Validated Inquiry Form**: Copy email immediately or dispatch validated inquiries via `/api/contact`.

### Built-in Local Studio CMS (`[STUDIO // CMS]`)
- **Swiss Spec-Sheet Aesthetic**: High-contrast monochrome workbench with numbered edit blocks, bold input typography, and active field focus highlighting.
- **Side-by-Side Sticky Live Preview**: Edit blocks on the left while watching a real-time preview of cards, wide modals, hero copy, timeline, and contact channels pinned on the right.
- **Zero-Scroll Project Switcher**: Switch between projects from a top pill bar and edit immediately without scrolling past cards.
- **Direct Image Uploads**: Drag-and-drop or browse portrait and project images directly into `client/public/uploads/` via `/api/upload`.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, TypeScript, Vite, Lucide Icons, Custom CSS Design System |
| **Backend** | Node.js, Express 4, TypeScript (`tsx` in dev), CORS, `dotenv` |
| **Storage (Local CMS)** | JSON persistence (`server/data/config.json`, `server/data/projects.json`) + local image uploads (`client/public/uploads/`) |

---

## Project Structure

```text
porto/
├── client/                         # Frontend (React + Vite + TypeScript)
│   ├── public/
│   │   ├── images/projects/        # Default vector project thumbnails
│   │   └── uploads/                # Uploaded portrait & project assets
│   ├── src/
│   │   ├── assets/images/          # Fallback portrait assets
│   │   ├── components/
│   │   │   ├── admin/              # Portfolio Studio CMS (AdminDashboard)
│   │   │   ├── common/             # Button, Badge, SectionHeading, ProjectModal, CommandPalette, ResumeModal
│   │   │   ├── hero/               # HeroShowcase (Dossier + Interactive Stage)
│   │   │   └── layout/             # Navbar (with scroll progress & ⌘K), Footer
│   │   ├── data/                   # Bundled fallback config & projects
│   │   ├── sections/               # HeroSection, WorksSection, AboutSection, JourneySection, ContactSection
│   │   ├── styles/                 # design-system.css, global.css
│   │   ├── types/                  # PortfolioConfig, Project, SocialLinks
│   │   └── App.tsx                 # Root orchestrator & keyboard shortcuts
│   └── vite.config.ts              # Proxies /api requests to Express (:3000)
│
├── server/                         # Backend API (Express + TypeScript)
│   ├── data/
│   │   ├── config.json             # Live portfolio configuration
│   │   └── projects.json           # Live projects registry
│   ├── src/
│   │   ├── controllers/            # config, projects, upload, contact handlers
│   │   ├── middleware/             # request logger & error handler
│   │   ├── routes/                 # /api/health, /api/config, /api/projects, /api/upload, /api/contact
│   │   ├── app.ts                  # Express app configuration
│   │   └── server.ts               # Server entry point
│   └── .env.example                # Environment template
│
├── LICENSE                         # MIT License
├── package.json                    # npm workspaces root
└── README.md
```

---

## Getting Started

### Prerequisites
- **Node.js** `>= 18.0.0`
- **npm** `>= 9.0.0`

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment (Optional for Defaults)
Copy `server/.env.example` to `server/.env` if not already present:
```env
PORT=3000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### 3. Run in Development
Start both the Express API (`:3000`) and Vite dev server (`:5173`) concurrently:
```bash
npm run dev
```

Or run each workspace separately:
```bash
npm run dev:server   # Express API on http://localhost:3000
npm run dev:client   # Vite client on http://localhost:5173
```

### 4. Build for Production
Type-check and compile both `server` and `client`:
```bash
npm run build
```

---

## Using the Local Studio CMS

In development mode (`npm run dev`), open the visual CMS using any of these methods:
- Click the **`[STUDIO // CMS]`** button at the bottom-right corner of the page
- Press **`Ctrl + Shift + A`** (or **`Cmd + Shift + A`** on macOS)
- Visit `http://localhost:5173/?admin=true` or `http://localhost:5173/#admin`

All changes saved via **SAVE & DEPLOY** persist to `server/data/config.json`, `server/data/projects.json`, and `client/public/uploads/`.

---

## API Reference

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | Service health, uptime, and timestamp |
| `GET` | `/api/config` | Read live portfolio configuration |
| `PUT` | `/api/config` | Persist updated configuration to disk |
| `GET` | `/api/projects` | List all portfolio projects |
| `GET` | `/api/projects/:id` | Retrieve a single project by ID |
| `POST` | `/api/projects` | Create a new project entry |
| `PUT` | `/api/projects/:id` | Update an existing project |
| `DELETE` | `/api/projects/:id` | Delete a project entry |
| `POST` | `/api/upload` | Upload base64 image asset to `client/public/uploads/` |
| `POST` | `/api/contact` | Validate and log contact inquiry submissions |

---

## Keyboard Shortcuts

- **`Ctrl + K`** / **`⌘K`**: Open Quick Command Palette
- **`Ctrl + Shift + A`** / **`⌘ + Shift + A`**: Toggle Portfolio Studio CMS
- **`Esc`**: Close active modal, palette, or CMS overlay

---

## Security & Public Deployment Notes

- The **`[STUDIO // CMS]`** launcher button is only rendered in development mode (`import.meta.env.DEV`).
- The Express write endpoints (`PUT /api/config`, `POST/PUT/DELETE /api/projects`, `POST /api/upload`) are built for **local authoring** and do not enforce authentication.
  - **Recommended for public hosting:** Deploy `client/dist` as a static site (e.g., Vercel, Netlify, Cloudflare Pages) after syncing your local data into `client/src/data/`, **or** add authentication middleware before exposing the Express CMS endpoints on a public server.
- Never commit `.env` files (already excluded in `.gitignore`).

---

## License

Licensed under the [MIT License](./LICENSE).
