import { useState, useEffect, ChangeEvent } from 'react';
import { PortfolioConfig, Project } from '../../types';
import {
  Upload,
  Save,
  Plus,
  Trash2,
  CheckCircle2,
  RefreshCw,
  X,
  ArrowUpRight,
} from 'lucide-react';
import './AdminDashboard.css';

interface AdminDashboardProps {
  initialConfig: PortfolioConfig;
  initialProjects: Project[];
  onClose: () => void;
  onSaveSuccess: (updatedConfig: PortfolioConfig, updatedProjects: Project[]) => void;
}

export type SectionId =
  | 'identity'
  | 'hero'
  | 'projects'
  | 'about'
  | 'skills'
  | 'journey'
  | 'contact';

interface SectionMeta {
  id: SectionId;
  code: string;
  label: string;
  summary: string;
}

const SECTIONS: SectionMeta[] = [
  { id: 'identity', code: 'MOD-01', label: 'IDENTITY', summary: 'Profile & Portrait Spec' },
  { id: 'hero', code: 'MOD-02', label: 'HERO', summary: 'Headline & CTA Matrix' },
  { id: 'projects', code: 'MOD-03', label: 'PROJECTS', summary: 'Artifact Catalog & Assets' },
  { id: 'about', code: 'MOD-04', label: 'ABOUT', summary: 'Editorial Manifesto' },
  { id: 'skills', code: 'MOD-05', label: 'SKILLS', summary: 'Toolchain Domains' },
  { id: 'journey', code: 'MOD-06', label: 'JOURNEY', summary: 'Chronological Log' },
  { id: 'contact', code: 'MOD-07', label: 'CONTACT', summary: 'Transmission Channels' },
];

export default function AdminDashboard({
  initialConfig,
  initialProjects,
  onClose,
  onSaveSuccess,
}: AdminDashboardProps) {
  const [config, setConfig] = useState<PortfolioConfig>(initialConfig);
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [activeSection, setActiveSection] = useState<SectionId>('identity');
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    initialProjects[0]?.id || ''
  );

  // Persistence & upload state
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOverDropzone, setDragOverDropzone] = useState(false);

  // Real-time telemetry clock
  const [currentTime, setCurrentTime] = useState(new Date().toISOString());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date().toISOString()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Escape key closes editor
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Upload image to backend /api/upload
  const handleImageFileUpload = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file (PNG, JPG, SVG, WebP)');
      return;
    }

    setUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64Data = reader.result as string;
        const target = activeSection === 'identity' ? 'profile' : 'project';

        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            filename: file.name,
            data: base64Data,
            target,
          }),
        });

        const data = await res.json();
        if (res.ok && data.url) {
          if (activeSection === 'identity') {
            setConfig((prev) => ({ ...prev, profileImage: data.url }));
          } else if (activeSection === 'projects') {
            setProjects((prev) =>
              prev.map((p) =>
                p.id === selectedProjectId ? { ...p, image: data.url } : p
              )
            );
          }
          setSaveStatus(`ASSET UPLOADED // ${data.filename}`);
          setTimeout(() => setSaveStatus(null), 3500);
        } else {
          alert('Upload failed: ' + (data.error || 'Server error'));
        }
      } catch (err: any) {
        alert('Network upload error: ' + err.message);
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleImageFileUpload(e.target.files[0]);
    }
  };

  // Save all changes to disk via backend
  const handleDeployChanges = async () => {
    setIsSaving(true);
    setSaveStatus('SYNCING // WRITING SPEC TO DISK...');

    try {
      const resConfig = await fetch('/api/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });

      let projectsOk = true;
      for (const p of projects) {
        let resP = await fetch(`/api/projects/${p.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(p),
        });
        if (resP.status === 404) {
          resP = await fetch('/api/projects', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(p),
          });
        }
        if (!resP.ok) projectsOk = false;
      }

      if (resConfig.ok && projectsOk) {
        setSaveStatus('SAVED // CHANGES PERSISTED TO DISK');
        onSaveSuccess(config, projects);
        setTimeout(() => setSaveStatus(null), 4000);
      } else {
        setSaveStatus('ERROR // CHECK SERVER LOGS');
      }
    } catch {
      setSaveStatus('OFFLINE // CANNOT REACH BACKEND');
    } finally {
      setIsSaving(false);
    }
  };

  // Project management
  const selectedProject =
    projects.find((p) => p.id === selectedProjectId) || projects[0];

  const updateSelectedProject = (field: keyof Project, val: any) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === selectedProjectId ? { ...p, [field]: val } : p))
    );
  };

  const handleAddProject = () => {
    const newId = 'proj-' + Date.now().toString(36);
    const newProj: Project = {
      id: newId,
      title: 'New Project Artifact',
      tagline: 'High-Impact Web Experience & Interface',
      description:
        'Document the architecture, engineering challenges, and technical results here.',
      category: 'Web App',
      year: new Date().getFullYear().toString(),
      technologies: ['TypeScript', 'React', 'Node.js'],
      image: '/images/projects/aether.svg',
      featured: false,
    };
    setProjects((prev) => [newProj, ...prev]);
    setSelectedProjectId(newId);
    setActiveSection('projects');
  };

  const handleDeleteProject = (id: string) => {
    if (projects.length <= 1) {
      alert('At least one project entry must remain.');
      return;
    }
    if (confirm('Delete this project permanently?')) {
      const filtered = projects.filter((p) => p.id !== id);
      setProjects(filtered);
      setSelectedProjectId(filtered[0].id);
      fetch(`/api/projects/${id}`, { method: 'DELETE' });
    }
  };

  const activeSectionMeta =
    SECTIONS.find((s) => s.id === activeSection) || SECTIONS[0];

  // ==========================================
  // SECTION RENDERERS (SPEC-CARD GRID)
  // ==========================================
  const renderSectionContent = () => {
    switch (activeSection) {
      case 'identity':
        return (
          <div className="spec-grid">
            {/* ID-01: Live Profile Preview Card */}
            <article className="spec-card">
              <header className="spec-card__head">
                <span className="spec-id">ID-01</span>
                <span className="spec-tag">PREVIEW</span>
              </header>
              <div className="spec-card__canvas spec-dot-grid">
                <div className="identity-preview-row">
                  <div className="identity-avatar-box">
                    <img
                      src={config.profileImage || '/src/assets/images/profile.png'}
                      alt={config.name}
                      className="identity-avatar-img"
                    />
                  </div>
                  <div className="identity-meta">
                    <div className="identity-meta-row">
                      <span className="meta-k">NAME</span>
                      <span className="meta-v meta-v--strong">{config.name}</span>
                    </div>
                    <div className="identity-meta-row">
                      <span className="meta-k">ROLE</span>
                      <span className="meta-v">{config.role}</span>
                    </div>
                    <div className="identity-meta-row">
                      <span className="meta-k">LOC</span>
                      <span className="meta-v">{config.location}</span>
                    </div>
                  </div>
                </div>
                <span className="spec-badge">PROFILE</span>
              </div>
              <div className="spec-card__subhead">
                <span>SOURCE</span>
                <span>CONFIG</span>
              </div>
              <div className="spec-card__code">
                {`<Profile name="${config.name}" location="${config.location}" />`}
              </div>
            </article>

            {/* ID-02: Portrait Upload Card */}
            <article
              className={`spec-card ${dragOverDropzone ? 'spec-card--dragover' : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverDropzone(true);
              }}
              onDragLeave={() => setDragOverDropzone(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOverDropzone(false);
                if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                  handleImageFileUpload(e.dataTransfer.files[0]);
                }
              }}
            >
              <header className="spec-card__head">
                <span className="spec-id">ID-02</span>
                <span className="spec-tag">PORTRAIT ASSET</span>
              </header>
              <div className="spec-card__canvas spec-dot-grid spec-dropzone-canvas">
                <div className="dropzone-center">
                  <p className="dropzone-copy">
                    DROP PNG, JPG OR WEBP HERE, OR BROWSE LOCAL DISK
                  </p>
                  <label className="spec-btn spec-btn--solid">
                    <Upload size={13} />
                    <span>{uploading ? 'UPLOADING...' : 'SELECT FILE'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileInputChange}
                      style={{ display: 'none' }}
                    />
                  </label>
                </div>
                <span className="spec-badge">AVATAR</span>
              </div>
              <div className="spec-card__subhead">
                <span>TARGET</span>
                <span>IMAGE</span>
              </div>
              <div className="spec-card__code">
                {config.profileImage || '/src/assets/images/profile.png'}
              </div>
            </article>

            {/* ID-03: Name & Role Fields */}
            <article className="spec-card">
              <header className="spec-card__head">
                <span className="spec-id">ID-03</span>
                <span className="spec-tag">CORE FIELDS</span>
              </header>
              <div className="spec-card__form">
                <div className="spec-field">
                  <label className="spec-label">DEVELOPER NAME</label>
                  <input
                    type="text"
                    className="spec-input"
                    value={config.name}
                    onChange={(e) => setConfig({ ...config, name: e.target.value })}
                  />
                </div>
                <div className="spec-field">
                  <label className="spec-label">PRIMARY ROLE</label>
                  <input
                    type="text"
                    className="spec-input"
                    value={config.role}
                    onChange={(e) => setConfig({ ...config, role: e.target.value })}
                  />
                </div>
              </div>
              <div className="spec-card__subhead">
                <span>BINDING</span>
                <span>STRING</span>
              </div>
              <div className="spec-card__code">
                config.name &amp; config.role
              </div>
            </article>

            {/* ID-04: Location & Status Fields */}
            <article className="spec-card">
              <header className="spec-card__head">
                <span className="spec-id">ID-04</span>
                <span className="spec-tag">LOCATION &amp; META</span>
              </header>
              <div className="spec-card__form">
                <div className="spec-field">
                  <label className="spec-label">LOCATION / BASE</label>
                  <input
                    type="text"
                    className="spec-input"
                    value={config.location}
                    onChange={(e) => setConfig({ ...config, location: e.target.value })}
                  />
                </div>
                <div className="spec-field">
                  <label className="spec-label">STATUS NOTE (INTERNAL CONFIG)</label>
                  <input
                    type="text"
                    className="spec-input"
                    value={config.status.text}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        status: { ...config.status, text: e.target.value },
                      })
                    }
                  />
                </div>
              </div>
              <div className="spec-card__subhead">
                <span>BINDING</span>
                <span>METADATA</span>
              </div>
              <div className="spec-card__code">
                config.location &amp; config.status.text
              </div>
            </article>
          </div>
        );

      case 'hero':
        return (
          <div className="spec-grid">
            {/* HR-01: Live Hero Preview */}
            <article className="spec-card spec-card--full">
              <header className="spec-card__head">
                <span className="spec-id">HR-01</span>
                <span className="spec-tag">LIVE BANNER PREVIEW</span>
              </header>
              <div className="spec-card__canvas spec-dot-grid hero-preview-canvas">
                <div className="hero-preview-eyebrow">
                  {config.hero.eyebrow || 'EYEBROW LABEL'}
                </div>
                <h2 className="hero-preview-title">
                  {config.hero.headlinePart1}{' '}
                  <span className="hero-preview-italic">
                    {config.hero.headlinePart2}
                  </span>
                </h2>
                <p className="hero-preview-desc">{config.hero.description}</p>
                <div className="hero-preview-ctas">
                  <span className="spec-btn spec-btn--solid spec-btn--static">
                    {config.hero.ctaPrimary}
                  </span>
                  <span className="spec-btn spec-btn--static">
                    {config.hero.ctaSecondary}
                  </span>
                </div>
                <span className="spec-badge">HERO</span>
              </div>
              <div className="spec-card__subhead">
                <span>SOURCE</span>
                <span>JSX</span>
              </div>
              <div className="spec-card__code">
                {`<HeroSection eyebrow="${config.hero.eyebrow}" cta="${config.hero.ctaPrimary}" />`}
              </div>
            </article>

            {/* HR-02: Eyebrow & Headlines */}
            <article className="spec-card">
              <header className="spec-card__head">
                <span className="spec-id">HR-02</span>
                <span className="spec-tag">HEADLINES</span>
              </header>
              <div className="spec-card__form">
                <div className="spec-field">
                  <label className="spec-label">HERO EYEBROW TAG</label>
                  <input
                    type="text"
                    className="spec-input"
                    value={config.hero.eyebrow}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        hero: { ...config.hero, eyebrow: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="spec-field-row">
                  <div className="spec-field">
                    <label className="spec-label">HEADLINE (PART 1)</label>
                    <input
                      type="text"
                      className="spec-input"
                      value={config.hero.headlinePart1}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          hero: { ...config.hero, headlinePart1: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div className="spec-field">
                    <label className="spec-label">ITALIC ACCENT (PART 2)</label>
                    <input
                      type="text"
                      className="spec-input"
                      value={config.hero.headlinePart2}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          hero: { ...config.hero, headlinePart2: e.target.value },
                        })
                      }
                    />
                  </div>
                </div>
              </div>
              <div className="spec-card__subhead">
                <span>FIELD GROUP</span>
                <span>TYPOGRAPHY</span>
              </div>
              <div className="spec-card__code">
                config.hero.eyebrow / headlinePart1 / headlinePart2
              </div>
            </article>

            {/* HR-03: Description & CTAs */}
            <article className="spec-card">
              <header className="spec-card__head">
                <span className="spec-id">HR-03</span>
                <span className="spec-tag">COPY &amp; ACTIONS</span>
              </header>
              <div className="spec-card__form">
                <div className="spec-field">
                  <label className="spec-label">SUPPORTING DESCRIPTION</label>
                  <textarea
                    rows={3}
                    className="spec-input spec-textarea"
                    value={config.hero.description}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        hero: { ...config.hero, description: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="spec-field-row">
                  <div className="spec-field">
                    <label className="spec-label">PRIMARY CTA</label>
                    <input
                      type="text"
                      className="spec-input"
                      value={config.hero.ctaPrimary}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          hero: { ...config.hero, ctaPrimary: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div className="spec-field">
                    <label className="spec-label">SECONDARY CTA</label>
                    <input
                      type="text"
                      className="spec-input"
                      value={config.hero.ctaSecondary}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          hero: { ...config.hero, ctaSecondary: e.target.value },
                        })
                      }
                    />
                  </div>
                </div>
              </div>
              <div className="spec-card__subhead">
                <span>FIELD GROUP</span>
                <span>ACTIONS</span>
              </div>
              <div className="spec-card__code">
                config.hero.description / ctaPrimary / ctaSecondary
              </div>
            </article>
          </div>
        );

      case 'projects':
        return (
          <div className="spec-projects-stack">
            {/* Project Specimen Grid (mirrors RSP-01..RSP-06 from Photo 1) */}
            <div className="spec-grid">
              {projects.map((proj, idx) => {
                const isSelected = selectedProject && proj.id === selectedProject.id;
                const numStr = String(idx + 1).padStart(2, '0');
                return (
                  <article
                    key={proj.id}
                    className={`spec-card spec-card--selectable ${
                      isSelected ? 'spec-card--selected' : ''
                    }`}
                    onClick={() => setSelectedProjectId(proj.id)}
                  >
                    <header className="spec-card__head">
                      <span className="spec-id">PRJ-{numStr}</span>
                      <span className="spec-tag">
                        {isSelected ? 'ACTIVE // EDITING' : proj.year}
                      </span>
                    </header>
                    <div className="spec-card__canvas spec-dot-grid project-thumb-canvas">
                      <img
                        src={proj.image}
                        alt={proj.title}
                        className="project-specimen-img"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                      <span className="spec-badge">
                        {proj.title.toUpperCase()}
                      </span>
                    </div>
                    <div className="spec-card__subhead">
                      <span>{proj.category.toUpperCase()}</span>
                      <span>{proj.featured ? 'FEATURED' : 'STANDARD'}</span>
                    </div>
                    <div className="spec-card__code">
                      {`<Project id="${proj.id}" stack={[${proj.technologies
                        .slice(0, 3)
                        .map((t) => `"${t}"`)
                        .join(', ')}]} />`}
                    </div>
                  </article>
                );
              })}

              {/* Add New Project Card */}
              <article
                className="spec-card spec-card--add"
                onClick={handleAddProject}
              >
                <header className="spec-card__head">
                  <span className="spec-id">PRJ-NEW</span>
                  <span className="spec-tag">CREATE</span>
                </header>
                <div className="spec-card__canvas spec-dot-grid add-project-canvas">
                  <div className="add-project-inner">
                    <Plus size={22} />
                    <span>ADD NEW PROJECT</span>
                  </div>
                  <span className="spec-badge">+ NEW</span>
                </div>
                <div className="spec-card__subhead">
                  <span>ACTION</span>
                  <span>ARRAY.PUSH</span>
                </div>
                <div className="spec-card__code">
                  Click to append a new project specification card
                </div>
              </article>
            </div>

            {/* Active Project Inspector / Editor */}
            {selectedProject && (
              <article className="spec-card spec-card--full spec-card--inspector">
                <header className="spec-card__head">
                  <div className="inspector-head-left">
                    <span className="spec-id">
                      INSPECTOR // PRJ-
                      {String(
                        projects.findIndex((p) => p.id === selectedProject.id) + 1
                      ).padStart(2, '0')}
                    </span>
                    <span className="spec-tag">{selectedProject.title.toUpperCase()}</span>
                  </div>
                  <div className="inspector-head-actions">
                    <button
                      type="button"
                      className="spec-btn spec-btn--mini"
                      onClick={handleAddProject}
                    >
                      <Plus size={12} />
                      <span>NEW</span>
                    </button>
                    <button
                      type="button"
                      className="spec-btn spec-btn--mini spec-btn--danger"
                      onClick={() => handleDeleteProject(selectedProject.id)}
                    >
                      <Trash2 size={12} />
                      <span>DELETE</span>
                    </button>
                  </div>
                </header>

                <div className="spec-card__form">
                  <div className="spec-field-row">
                    <div className="spec-field">
                      <label className="spec-label">PROJECT TITLE</label>
                      <input
                        type="text"
                        className="spec-input"
                        value={selectedProject.title}
                        onChange={(e) => updateSelectedProject('title', e.target.value)}
                      />
                    </div>
                    <div className="spec-field">
                      <label className="spec-label">CATEGORY / DOMAIN</label>
                      <select
                        className="spec-input spec-select"
                        value={selectedProject.category}
                        onChange={(e) =>
                          updateSelectedProject('category', e.target.value)
                        }
                      >
                        <option value="Web App">Web App</option>
                        <option value="Game Dev">Game Dev</option>
                        <option value="Engineering">Engineering</option>
                        <option value="Creative Coding">Creative Coding</option>
                        <option value="UI/UX">UI/UX</option>
                      </select>
                    </div>
                    <div className="spec-field spec-field--narrow">
                      <label className="spec-label">YEAR</label>
                      <input
                        type="text"
                        className="spec-input"
                        value={selectedProject.year}
                        onChange={(e) => updateSelectedProject('year', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="spec-field">
                    <label className="spec-label">ONE-LINE TAGLINE</label>
                    <input
                      type="text"
                      className="spec-input"
                      value={selectedProject.tagline}
                      onChange={(e) => updateSelectedProject('tagline', e.target.value)}
                    />
                  </div>

                  <div className="spec-field">
                    <label className="spec-label">DETAILED DESCRIPTION</label>
                    <textarea
                      rows={3}
                      className="spec-input spec-textarea"
                      value={selectedProject.description}
                      onChange={(e) =>
                        updateSelectedProject('description', e.target.value)
                      }
                    />
                  </div>

                  <div className="spec-field-row">
                    <div className="spec-field">
                      <label className="spec-label">TECHNOLOGIES (COMMA-SEPARATED)</label>
                      <input
                        type="text"
                        className="spec-input"
                        value={selectedProject.technologies.join(', ')}
                        onChange={(e) =>
                          updateSelectedProject(
                            'technologies',
                            e.target.value
                              .split(',')
                              .map((t) => t.trim())
                              .filter(Boolean)
                          )
                        }
                      />
                    </div>
                    <div className="spec-field">
                      <label className="spec-label">FEATURED STATUS</label>
                      <button
                        type="button"
                        className={`spec-btn spec-btn--toggle ${
                          selectedProject.featured ? 'spec-btn--solid' : ''
                        }`}
                        onClick={() =>
                          updateSelectedProject('featured', !selectedProject.featured)
                        }
                      >
                        <span>
                          {selectedProject.featured
                            ? 'FEATURED // TRUE'
                            : 'FEATURED // FALSE'}
                        </span>
                      </button>
                    </div>
                  </div>

                  <div
                    className={`spec-upload-strip ${
                      dragOverDropzone ? 'spec-upload-strip--dragover' : ''
                    }`}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverDropzone(true);
                    }}
                    onDragLeave={() => setDragOverDropzone(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragOverDropzone(false);
                      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                        handleImageFileUpload(e.dataTransfer.files[0]);
                      }
                    }}
                  >
                    <div className="spec-upload-info">
                      <span className="spec-label">PROJECT IMAGE ASSET</span>
                      <span className="spec-upload-path">{selectedProject.image}</span>
                    </div>
                    <label className="spec-btn spec-btn--solid">
                      <Upload size={13} />
                      <span>{uploading ? 'UPLOADING...' : 'UPLOAD IMAGE'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileInputChange}
                        style={{ display: 'none' }}
                      />
                    </label>
                  </div>
                </div>
              </article>
            )}
          </div>
        );

      case 'about':
        return (
          <div className="spec-grid">
            {/* AB-01: Live Preview */}
            <article className="spec-card">
              <header className="spec-card__head">
                <span className="spec-id">AB-01</span>
                <span className="spec-tag">MANIFESTO PREVIEW</span>
              </header>
              <div className="spec-card__canvas spec-dot-grid about-preview-canvas">
                <blockquote className="about-preview-quote">
                  &ldquo;{config.about.headline}&rdquo;
                </blockquote>
                <div className="about-preview-paras">
                  {config.about.paragraphs.map((p, idx) => (
                    <p key={idx} className="about-preview-p">
                      <span className="about-idx">[0{idx + 1}]</span> {p}
                    </p>
                  ))}
                </div>
                <span className="spec-badge">ABOUT</span>
              </div>
              <div className="spec-card__subhead">
                <span>SOURCE</span>
                <span>PARAGRAPHS ({config.about.paragraphs.length})</span>
              </div>
              <div className="spec-card__code">
                {`<AboutSection headline="${config.about.headline.slice(0, 38)}..." />`}
              </div>
            </article>

            {/* AB-02: Form Editor */}
            <article className="spec-card">
              <header className="spec-card__head">
                <span className="spec-id">AB-02</span>
                <span className="spec-tag">EDITORIAL COPY</span>
              </header>
              <div className="spec-card__form">
                <div className="spec-field">
                  <label className="spec-label">CORE HEADLINE PHILOSOPHY</label>
                  <input
                    type="text"
                    className="spec-input"
                    value={config.about.headline}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        about: { ...config.about, headline: e.target.value },
                      })
                    }
                  />
                </div>
                {config.about.paragraphs.map((para, pIdx) => (
                  <div key={pIdx} className="spec-field">
                    <label className="spec-label">PARAGRAPH 0{pIdx + 1}</label>
                    <textarea
                      rows={3}
                      className="spec-input spec-textarea"
                      value={para}
                      onChange={(e) => {
                        const newParas = [...config.about.paragraphs];
                        newParas[pIdx] = e.target.value;
                        setConfig({
                          ...config,
                          about: { ...config.about, paragraphs: newParas },
                        });
                      }}
                    />
                  </div>
                ))}
              </div>
              <div className="spec-card__subhead">
                <span>BINDING</span>
                <span>TEXT[]</span>
              </div>
              <div className="spec-card__code">
                config.about.headline &amp; config.about.paragraphs
              </div>
            </article>
          </div>
        );

      case 'skills':
        return (
          <div className="spec-grid">
            {config.skills.map((group, sIdx) => (
              <article key={group.category} className="spec-card">
                <header className="spec-card__head">
                  <span className="spec-id">
                    SKL-{String(sIdx + 1).padStart(2, '0')}
                  </span>
                  <span className="spec-tag">{group.category.toUpperCase()}</span>
                </header>
                <div className="spec-card__canvas spec-dot-grid skills-preview-canvas">
                  <div className="skills-chip-wrap">
                    {group.skills.map((skill) => (
                      <span key={skill} className="spec-chip">
                        {skill}
                      </span>
                    ))}
                  </div>
                  <span className="spec-badge">
                    {group.category.split(' ')[0].toUpperCase()}
                  </span>
                </div>
                <div className="spec-card__form spec-card__form--compact">
                  <div className="spec-field">
                    <label className="spec-label">
                      SKILLS (COMMA-SEPARATED)
                    </label>
                    <input
                      type="text"
                      className="spec-input"
                      value={group.skills.join(', ')}
                      onChange={(e) => {
                        const nextSkills = e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean);
                        setConfig((prev) => ({
                          ...prev,
                          skills: prev.skills.map((item, i) =>
                            i === sIdx ? { ...item, skills: nextSkills } : item
                          ),
                        }));
                      }}
                    />
                  </div>
                </div>
                <div className="spec-card__subhead">
                  <span>DOMAIN</span>
                  <span>{group.skills.length} ITEMS</span>
                </div>
                <div className="spec-card__code">
                  {`<SkillGroup name="${group.category}" count={${group.skills.length}} />`}
                </div>
              </article>
            ))}
          </div>
        );

      case 'journey':
        return (
          <div className="spec-grid">
            {config.journey.map((item, jIdx) => (
              <article key={jIdx} className="spec-card">
                <header className="spec-card__head">
                  <span className="spec-id">
                    JRN-{String(jIdx + 1).padStart(2, '0')}
                  </span>
                  <span className="spec-tag">{item.year}</span>
                </header>
                <div className="spec-card__form">
                  <div className="spec-field-row">
                    <div className="spec-field spec-field--narrow">
                      <label className="spec-label">YEAR RANGE</label>
                      <input
                        type="text"
                        className="spec-input"
                        value={item.year}
                        onChange={(e) => {
                          const val = e.target.value;
                          setConfig((prev) => ({
                            ...prev,
                            journey: prev.journey.map((entry, i) =>
                              i === jIdx ? { ...entry, year: val } : entry
                            ),
                          }));
                        }}
                      />
                    </div>
                    <div className="spec-field">
                      <label className="spec-label">MILESTONE TITLE</label>
                      <input
                        type="text"
                        className="spec-input"
                        value={item.title}
                        onChange={(e) => {
                          const val = e.target.value;
                          setConfig((prev) => ({
                            ...prev,
                            journey: prev.journey.map((entry, i) =>
                              i === jIdx ? { ...entry, title: val } : entry
                            ),
                          }));
                        }}
                      />
                    </div>
                  </div>
                  <div className="spec-field">
                    <label className="spec-label">ROLE / CONTEXT</label>
                    <input
                      type="text"
                      className="spec-input"
                      value={item.role}
                      onChange={(e) => {
                        const val = e.target.value;
                        setConfig((prev) => ({
                          ...prev,
                          journey: prev.journey.map((entry, i) =>
                            i === jIdx ? { ...entry, role: val } : entry
                          ),
                        }));
                      }}
                    />
                  </div>
                  <div className="spec-field">
                    <label className="spec-label">DESCRIPTION</label>
                    <textarea
                      rows={3}
                      className="spec-input spec-textarea"
                      value={item.description}
                      onChange={(e) => {
                        const val = e.target.value;
                        setConfig((prev) => ({
                          ...prev,
                          journey: prev.journey.map((entry, i) =>
                            i === jIdx ? { ...entry, description: val } : entry
                          ),
                        }));
                      }}
                    />
                  </div>
                </div>
                <div className="spec-card__subhead">
                  <span>MILESTONE</span>
                  <span>{item.year}</span>
                </div>
                <div className="spec-card__code">
                  {`<Milestone year="${item.year}" title="${item.title}" />`}
                </div>
              </article>
            ))}
          </div>
        );

      case 'contact':
        return (
          <div className="spec-grid">
            {/* CNT-01: Signals Overview */}
            <article className="spec-card">
              <header className="spec-card__head">
                <span className="spec-id">CNT-01</span>
                <span className="spec-tag">CHANNELS PREVIEW</span>
              </header>
              <div className="spec-card__canvas spec-dot-grid contact-preview-canvas">
                <div className="contact-preview-headline">
                  {config.contact.headline}
                </div>
                <div className="contact-preview-list">
                  <div className="contact-preview-row">
                    <span className="meta-k">MAIL</span>
                    <span className="meta-v">{config.contact.email}</span>
                  </div>
                  <div className="contact-preview-row">
                    <span className="meta-k">GH</span>
                    <span className="meta-v">{config.contact.social.github}</span>
                  </div>
                  <div className="contact-preview-row">
                    <span className="meta-k">IN</span>
                    <span className="meta-v">{config.contact.social.linkedin}</span>
                  </div>
                  {config.contact.social.twitter && (
                    <div className="contact-preview-row">
                      <span className="meta-k">X</span>
                      <span className="meta-v">{config.contact.social.twitter}</span>
                    </div>
                  )}
                </div>
                <span className="spec-badge">CONTACT</span>
              </div>
              <div className="spec-card__subhead">
                <span>SOURCE</span>
                <span>ENDPOINTS</span>
              </div>
              <div className="spec-card__code">
                {`<ContactSection email="${config.contact.email}" />`}
              </div>
            </article>

            {/* CNT-02: Contact Editor */}
            <article className="spec-card">
              <header className="spec-card__head">
                <span className="spec-id">CNT-02</span>
                <span className="spec-tag">CHANNEL CONFIGURATION</span>
              </header>
              <div className="spec-card__form">
                <div className="spec-field">
                  <label className="spec-label">CALL TO ACTION HEADLINE</label>
                  <input
                    type="text"
                    className="spec-input"
                    value={config.contact.headline}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        contact: { ...config.contact, headline: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="spec-field-row">
                  <div className="spec-field">
                    <label className="spec-label">EMAIL ADDRESS</label>
                    <input
                      type="email"
                      className="spec-input"
                      value={config.contact.email}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          contact: {
                            ...config.contact,
                            email: e.target.value,
                            social: {
                              ...config.contact.social,
                              email: `mailto:${e.target.value}`,
                            },
                          },
                        })
                      }
                    />
                  </div>
                  <div className="spec-field">
                    <label className="spec-label">GITHUB URL</label>
                    <input
                      type="text"
                      className="spec-input"
                      value={config.contact.social.github}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          contact: {
                            ...config.contact,
                            social: {
                              ...config.contact.social,
                              github: e.target.value,
                            },
                          },
                        })
                      }
                    />
                  </div>
                </div>
                <div className="spec-field-row">
                  <div className="spec-field">
                    <label className="spec-label">LINKEDIN URL</label>
                    <input
                      type="text"
                      className="spec-input"
                      value={config.contact.social.linkedin}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          contact: {
                            ...config.contact,
                            social: {
                              ...config.contact.social,
                              linkedin: e.target.value,
                            },
                          },
                        })
                      }
                    />
                  </div>
                  <div className="spec-field">
                    <label className="spec-label">TWITTER / X HANDLE</label>
                    <input
                      type="text"
                      className="spec-input"
                      value={config.contact.social.twitter || ''}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          contact: {
                            ...config.contact,
                            social: {
                              ...config.contact.social,
                              twitter: e.target.value,
                            },
                          },
                        })
                      }
                    />
                  </div>
                </div>
              </div>
              <div className="spec-card__subhead">
                <span>BINDING</span>
                <span>LINKS</span>
              </div>
              <div className="spec-card__code">
                config.contact &amp; config.contact.social
              </div>
            </article>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="spec-cms-overlay" role="dialog" aria-modal="true" aria-label="Portfolio Studio Editor">
      <div className="spec-cms-container">
        {/* ========================================================
            HERO SPEC HEADER CARD (Direct reference to Photo 1)
            ======================================================== */}
        <section className="spec-hero-card">
          <div className="spec-hero-left">
            <div className="spec-hero-ref">
              REF: PRT-CMS-2026 // {currentTime.slice(11, 19)} UTC
            </div>
            <h1 className="spec-hero-title">PORTFOLIO STUDIO</h1>
            <div className="spec-hero-rule" />
            <p className="spec-hero-subtitle">
              MODULAR PORTFOLIO CONFIGURATION &amp; ASSET SPECIFICATION
            </p>

            <div className="spec-hero-actions">
              <button
                type="button"
                className="spec-btn spec-btn--solid"
                onClick={handleDeployChanges}
                disabled={isSaving}
              >
                {isSaving ? (
                  <RefreshCw size={13} className="spin" />
                ) : (
                  <Save size={13} />
                )}
                <span>{isSaving ? 'SAVING SPEC...' : 'SAVE & DEPLOY'}</span>
              </button>

              <button
                type="button"
                className="spec-btn"
                onClick={onClose}
                title="Close Editor and Return to Site (Esc)"
              >
                <span>RETURN TO SITE</span>
                <ArrowUpRight size={13} />
              </button>
            </div>
          </div>

          <div className="spec-hero-divider" aria-hidden="true" />

          <div className="spec-hero-right">
            <button
              type="button"
              className="spec-close-icon-btn"
              onClick={onClose}
              aria-label="Close Editor"
              title="Close (Esc)"
            >
              <X size={14} />
            </button>

            {/* Barcode Decoration matching Photo 1 */}
            <svg
              className="spec-barcode"
              viewBox="0 0 220 44"
              aria-hidden="true"
            >
              {[
                [0, 3], [5, 1], [8, 2], [13, 4], [19, 1], [23, 2], [27, 1],
                [31, 3], [37, 2], [41, 1], [44, 4], [50, 2], [54, 1], [58, 3],
                [64, 1], [67, 2], [72, 4], [78, 1], [82, 2], [87, 3], [92, 1],
                [96, 2], [100, 4], [106, 1], [110, 2], [115, 3], [120, 1],
                [124, 2], [129, 4], [135, 1], [139, 2], [144, 3], [149, 1],
                [153, 2], [158, 4], [164, 2], [169, 1], [173, 3], [179, 2],
                [184, 1], [188, 3], [194, 2], [199, 1], [203, 4], [210, 2],
                [215, 3],
              ].map(([x, w], i) => (
                <rect key={i} x={x} y={0} width={w} height={44} fill="#111111" />
              ))}
            </svg>

            {/* Status Sub-panel matching Photo 1 INSTALLATION box */}
            <div className="spec-install-box">
              <div className="spec-install-head">
                <span>STATUS // {activeSectionMeta.code}</span>
              </div>
              <div className="spec-install-body">
                {saveStatus ? (
                  <span className="spec-status-live">
                    <CheckCircle2 size={12} />
                    <span>{saveStatus}</span>
                  </span>
                ) : (
                  <span>
                    {activeSectionMeta.label} — {activeSectionMeta.summary}
                  </span>
                )}
              </div>
            </div>

            <div className="spec-corner-l" aria-hidden="true" />
          </div>
        </section>

        {/* ========================================================
            SECTION NAVIGATION TABS
            ======================================================== */}
        <nav className="spec-nav-strip" aria-label="Editor Modules">
          {SECTIONS.map((sec) => {
            const isActive = sec.id === activeSection;
            return (
              <button
                key={sec.id}
                type="button"
                className={`spec-nav-tab ${isActive ? 'spec-nav-tab--active' : ''}`}
                onClick={() => setActiveSection(sec.id)}
              >
                <span className="spec-nav-code">{sec.code}</span>
                <span className="spec-nav-label">{sec.label}</span>
              </button>
            );
          })}
        </nav>

        {/* ========================================================
            MAIN 2-COLUMN SPEC CARD GRID
            ======================================================== */}
        <main className="spec-workspace">{renderSectionContent()}</main>
      </div>
    </div>
  );
}
