import { useState, useEffect } from 'react';
import { portfolioConfig as defaultPortfolioConfig } from './data/portfolioConfig';
import { projectsData as defaultProjectsData } from './data/projects';
import { PortfolioConfig, Project } from './types';
import Navbar from './components/layout/Navbar';
import HeroSection from './sections/HeroSection';
import WorksSection from './sections/WorksSection';
import AboutSection from './sections/AboutSection';
import JourneySection from './sections/JourneySection';
import ContactSection from './sections/ContactSection';
import Footer from './components/layout/Footer';
import ProjectModal from './components/common/ProjectModal';
import CommandPalette from './components/common/CommandPalette';
import ResumeModal from './components/common/ResumeModal';
import AdminDashboard from './components/admin/AdminDashboard';

export default function App() {
  const [config, setConfig] = useState<PortfolioConfig>(defaultPortfolioConfig);
  const [projects, setProjects] = useState<Project[]>(defaultProjectsData);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [showResumeModal, setShowResumeModal] = useState(false);
  const [showAdminDashboard, setShowAdminDashboard] = useState(false);

  const isDev = import.meta.env.DEV;

  // Load live data from Backend API (/api/config and /api/projects)
  useEffect(() => {
    let isMounted = true;

    // Check if URL triggers admin dashboard (?admin=true or #admin)
    if (
      window.location.search.includes('admin=true') ||
      window.location.hash === '#admin'
    ) {
      setShowAdminDashboard(true);
    }

    // Shortcuts: Ctrl+Shift+A (Admin CMS) and Ctrl/Cmd+K (Command Palette)
    const handleKeyShortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        setShowAdminDashboard((prev) => !prev);
      } else if ((e.ctrlKey || e.metaKey) && !e.shiftKey && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        setShowCommandPalette((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyShortcut);

    const fetchBackendData = async () => {
      try {
        const [resConfig, resProjects] = await Promise.all([
          fetch('/api/config'),
          fetch('/api/projects'),
        ]);

        if (resConfig.ok) {
          const configJson = await resConfig.json();
          if (isMounted && configJson && configJson.name) {
            setConfig(configJson);
          }
        }

        if (resProjects.ok) {
          const projectsJson = await resProjects.json();
          if (isMounted && Array.isArray(projectsJson) && projectsJson.length > 0) {
            setProjects(projectsJson);
          }
        }
      } catch {
        // Fallback safely to default bundled data
      }
    };

    fetchBackendData();
    return () => {
      isMounted = false;
      window.removeEventListener('keydown', handleKeyShortcut);
    };
  }, []);

  const handleSaveSuccess = (
    updatedConfig: PortfolioConfig,
    updatedProjects: Project[]
  ) => {
    setConfig(updatedConfig);
    setProjects(updatedProjects);
  };

  return (
    <div className="portfolio-app">
      {/* Top Navigation */}
      <Navbar
        name={config.name}
        onOpenCommandPalette={() => setShowCommandPalette(true)}
      />

      <main>
        {/* Hero Section with Interactive Split Stage */}
        <HeroSection
          config={config}
          projects={projects}
          onSelectProject={(project) => setSelectedProject(project)}
        />

        {/* Selected Works Section (Visual Grid + Tech/Category Filter) */}
        <WorksSection
          projects={projects}
          onSelectProject={(project) => setSelectedProject(project)}
        />

        {/* Consolidated About & Technical Expertise Section */}
        <AboutSection
          about={config.about}
          skills={config.skills}
          onOpenResume={() => setShowResumeModal(true)}
        />

        {/* Chronological Journey */}
        <JourneySection journey={config.journey} />

        {/* Contact & Inquiry Channel */}
        <ContactSection contact={config.contact} />
      </main>

      {/* Compact Non-Repetitive Footer */}
      <Footer
        name={config.name}
        role={config.role}
        location={config.location}
        onOpenResume={() => setShowResumeModal(true)}
      />

      {/* Wide Case Study Deep-Dive Modal */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      {/* Quick Command Palette (Ctrl+K / Cmd+K) */}
      <CommandPalette
        isOpen={showCommandPalette}
        onClose={() => setShowCommandPalette(false)}
        config={config}
        projects={projects}
        onSelectProject={(project) => setSelectedProject(project)}
        onOpenResume={() => setShowResumeModal(true)}
      />

      {/* Printable Quick Resume Modal */}
      <ResumeModal
        isOpen={showResumeModal}
        onClose={() => setShowResumeModal(false)}
        config={config}
        projects={projects}
      />

      {/* Floating Launcher Button to Open Visual Admin Dashboard (Only visible in Local Development) */}
      {isDev && !showAdminDashboard && (
        <button
          className="hud-launcher-pill"
          onClick={() => setShowAdminDashboard(true)}
          aria-label="Open Portfolio Studio CMS"
          title="Open Portfolio Studio CMS (Ctrl+Shift+A)"
        >
          <span className="hud-launcher-dot" aria-hidden="true" />
          <span>[STUDIO // CMS]</span>
        </button>
      )}

      {/* Portfolio Studio Admin Dashboard Overlay */}
      {showAdminDashboard && (
        <AdminDashboard
          initialConfig={config}
          initialProjects={projects}
          onClose={() => setShowAdminDashboard(false)}
          onSaveSuccess={handleSaveSuccess}
        />
      )}
    </div>
  );
}
