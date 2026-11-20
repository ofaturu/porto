import { useState, useEffect } from 'react';
import { portfolioConfig as defaultPortfolioConfig } from './data/portfolioConfig';
import { projectsData as defaultProjectsData } from './data/projects';
import { PortfolioConfig, Project } from './types';
import Navbar from './components/layout/Navbar';
import HeroSection from './sections/HeroSection';
import WorksSection from './sections/WorksSection';
import AboutSection from './sections/AboutSection';
import ExpertiseSection from './sections/ExpertiseSection';
import JourneySection from './sections/JourneySection';
import ContactSection from './sections/ContactSection';
import Footer from './components/layout/Footer';
import ProjectModal from './components/common/ProjectModal';
import AdminDashboard from './components/admin/AdminDashboard';
import { Sliders } from 'lucide-react';

export default function App() {
  const [config, setConfig] = useState<PortfolioConfig>(defaultPortfolioConfig);
  const [projects, setProjects] = useState<Project[]>(defaultProjectsData);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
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

    // Secret shortcut: Ctrl + Shift + A (or Cmd + Shift + A) to toggle CMS
    const handleKeyShortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        setShowAdminDashboard((prev) => !prev);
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
        available={config.status.available}
        availabilityText={config.status.text}
      />

      <main>
        {/* Hero Section with Signature Orbit Engine */}
        <HeroSection
          config={config}
          projects={projects}
          onSelectProject={(project) => setSelectedProject(project)}
        />

        {/* Selected Works Section */}
        <WorksSection
          projects={projects}
          onSelectProject={(project) => setSelectedProject(project)}
        />

        {/* About & Craft Philosophy */}
        <AboutSection about={config.about} role={config.role} />

        {/* Technical Expertise & Toolchain */}
        <ExpertiseSection skills={config.skills} />

        {/* Chronological Journey */}
        <JourneySection journey={config.journey} />

        {/* Contact & Inquiry Channel */}
        <ContactSection contact={config.contact} />
      </main>

      {/* Footer */}
      <Footer
        name={config.name}
        role={config.role}
        location={config.location}
        social={config.contact.social}
      />

      {/* Case Study Deep-Dive Modal */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      {/* Floating Launcher Button to Open Visual Admin Dashboard (Only visible in Local Development) */}
      {isDev && !showAdminDashboard && (
        <button
          className="hud-launcher-pill"
          onClick={() => setShowAdminDashboard(true)}
          aria-label="Open Visual CMS Admin Dashboard"
          title="Open DataV Visual CMS Dashboard (Dev Only)"
        >
          <Sliders size={13} />
          <span>[CMS_DASHBOARD]</span>
        </button>
      )}

      {/* DataV Pixel HUD Admin Dashboard Overlay */}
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
