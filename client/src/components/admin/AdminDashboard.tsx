import { useState, useEffect, DragEvent, ChangeEvent } from 'react';
import { PortfolioConfig, Project } from '../../types';
import {
  Upload,
  Save,
  ArrowLeft,
  Plus,
  Trash2,
  CheckCircle2,
  RefreshCw,
  Folder,
  Layers,
  User,
  Sliders,
  Terminal,
} from 'lucide-react';
import './AdminDashboard.css';

interface AdminDashboardProps {
  initialConfig: PortfolioConfig;
  initialProjects: Project[];
  onClose: () => void;
  onSaveSuccess: (updatedConfig: PortfolioConfig, updatedProjects: Project[]) => void;
}

type NodeCategory = 'identity' | 'hero' | 'projects' | 'about' | 'skills' | 'journey' | 'contact';

export default function AdminDashboard({
  initialConfig,
  initialProjects,
  onClose,
  onSaveSuccess,
}: AdminDashboardProps) {
  const [config, setConfig] = useState<PortfolioConfig>(initialConfig);
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [activeCategory, setActiveCategory] = useState<NodeCategory>('identity');
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    initialProjects[0]?.id || ''
  );

  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOverDropzone, setDragOverDropzone] = useState(false);

  // Telemetry real-time clock
  const [currentTime, setCurrentTime] = useState(new Date().toISOString());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date().toISOString()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Keyboard shortcut: ESC to exit dashboard
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Handle Drag & Drop for Node selection
  const handleNodeDragStart = (e: DragEvent, category: NodeCategory, projectId?: string) => {
    e.dataTransfer.setData('text/plain', JSON.stringify({ category, projectId }));
  };

  const handleDropzoneDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragOverDropzone(false);

    // If dropping files (photo upload)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleImageFileUpload(e.dataTransfer.files[0]);
      return;
    }

    // If dropping category nodes
    try {
      const dataStr = e.dataTransfer.getData('text/plain');
      if (dataStr) {
        const parsed = JSON.parse(dataStr);
        if (parsed.category) {
          setActiveCategory(parsed.category);
          if (parsed.projectId) setSelectedProjectId(parsed.projectId);
        }
      }
    } catch {
      // not a json drag
    }
  };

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
        const target = activeCategory === 'identity' ? 'profile' : 'project';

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
          if (activeCategory === 'identity') {
            setConfig((prev) => ({ ...prev, profileImage: data.url }));
          } else if (activeCategory === 'projects') {
            setProjects((prev) =>
              prev.map((p) =>
                p.id === selectedProjectId ? { ...p, image: data.url } : p
              )
            );
          }
          setSaveStatus(`UPLOAD_SUCCESS [${data.filename}]`);
          setTimeout(() => setSaveStatus(null), 3000);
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

  // Save all changes to backend
  const handleDeployChanges = async () => {
    setIsSaving(true);
    setSaveStatus('TRANSMITTING_PAYLOAD...');

    try {
      // 1. Update config
      const resConfig = await fetch('/api/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });

      // 2. Update projects
      let projectsOk = true;
      for (const p of projects) {
        await fetch(`/api/projects/${p.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(p),
        });
      }

      if (resConfig.ok && projectsOk) {
        setSaveStatus('DEPLOYED // [200 OK] STATE PERSISTED TO DISK');
        onSaveSuccess(config, projects);
        setTimeout(() => setSaveStatus(null), 4000);
      } else {
        setSaveStatus('DEPLOY_FAILED // CHECK SERVER LOGS');
      }
    } catch {
      setSaveStatus('NETWORK_ERROR // CANNOT REACH BACKEND');
    } finally {
      setIsSaving(false);
    }
  };

  // Project management helpers
  const selectedProject = projects.find((p) => p.id === selectedProjectId) || projects[0];

  const updateSelectedProject = (field: keyof Project, val: any) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === selectedProjectId ? { ...p, [field]: val } : p))
    );
  };

  const handleAddProject = () => {
    const newId = 'project-' + Date.now().toString(36);
    const newProj: Project = {
      id: newId,
      title: 'New Spec Project',
      tagline: 'System Architecture & Interface',
      description: 'Describe the technical engineering challenges and solutions here.',
      category: 'Web App',
      year: new Date().getFullYear().toString(),
      technologies: ['TypeScript', 'React', 'Node.js'],
      image: '/images/projects/aether.svg',
      featured: false,
    };
    setProjects((prev) => [newProj, ...prev]);
    setSelectedProjectId(newId);
    setActiveCategory('projects');
  };

  const handleDeleteProject = (id: string) => {
    if (projects.length <= 1) {
      alert('At least one project must remain in showcase.');
      return;
    }
    if (confirm('Delete this project node?')) {
      const filtered = projects.filter((p) => p.id !== id);
      setProjects(filtered);
      setSelectedProjectId(filtered[0].id);
      fetch(`/api/projects/${id}`, { method: 'DELETE' });
    }
  };

  // Node hierarchy items
  const categories: { id: NodeCategory; label: string; icon: any; count?: number }[] = [
    { id: 'identity', label: 'PROFILE & IDENTITY', icon: User },
    { id: 'hero', label: 'HERO HEADLINES', icon: Terminal },
    { id: 'projects', label: 'PROJECTS SHOWCASE', icon: Layers, count: projects.length },
    { id: 'about', label: 'ABOUT & VALUES', icon: Folder },
    { id: 'skills', label: 'SKILLS TOOLCHAIN', icon: Sliders },
    { id: 'journey', label: 'CHRONOLOGY / JOURNEY', icon: Folder },
    { id: 'contact', label: 'CONTACT CHANNELS', icon: Terminal },
  ];

  return (
    <div className="admin-console">
      {/* HUD Telemetry Top Bar (DataV Cyber Aesthetic from Image 1) */}
      <header className="hud-topbar font-mono">
        <div className="hud-brand">
          <span className="hud-indicator-dot" />
          <span className="hud-title font-mono">DATAV // PORTFOLIO_KERNEL_v2.4</span>
          <span className="hud-tag">&lt;UQ22513,GS2513&gt;</span>
        </div>

        <div className="hud-telemetry">
          <span className="hud-stat">SYS_LATENCY: 4ms</span>
          <span className="hud-stat">TIME: {currentTime.slice(11, 19)} UTC</span>
          <span className="hud-stat hud-stat--active">MODE: LIVE_CMS_NODE_TREE</span>
        </div>

        <div className="hud-actions">
          <button
            className="hud-btn hud-btn--deploy"
            onClick={handleDeployChanges}
            disabled={isSaving}
          >
            {isSaving ? <RefreshCw size={13} className="spin" /> : <Save size={13} />}
            <span>DEPLOY CHANGES</span>
          </button>

          <button className="hud-btn hud-btn--exit" onClick={onClose} title="Exit to Public Site (Esc)">
            <ArrowLeft size={13} />
            <span>VIEW PUBLIC SITE</span>
          </button>
        </div>
      </header>

      {/* Main Workspace: Branching Tree (Image 2) + Live Inspector Pane */}
      <div className="hud-workspace">
        {/* LEFT / CENTER: Branching Node Graph with Curved SVG Connector Lines */}
        <section className="node-graph-viewport">
          <div className="node-graph-meta font-mono">
            <span>[TOPOLOGY_VIEWER // INTERACTIVE TREE]</span>
            <span className="node-graph-hint">CLICK OR DRAG NODE TO INSPECTOR</span>
          </div>

          <div className="node-graph-canvas">
            {/* SVG Connector Lines Overlay */}
            <svg className="node-connector-svg" width="100%" height="100%">
              <defs>
                <linearGradient id="cyanLine" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#00f0ff" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#00f0ff" stopOpacity="0.25" />
                </linearGradient>
                <linearGradient id="amberLine" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ffb800" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#ffb800" stopOpacity="0.3" />
                </linearGradient>
              </defs>

              {/* Dynamic Curved Bezier Lines from Central Core to Category Nodes */}
              {categories.map((cat, idx) => {
                const startX = 140;
                const startY = 260;
                const endX = 360;
                // Distribute category Y positions
                const endY = 70 + idx * 65;
                const midX = (startX + endX) / 2;

                const isSelected = activeCategory === cat.id;

                return (
                  <path
                    key={cat.id}
                    d={`M ${startX} ${startY} C ${midX} ${startY}, ${midX} ${endY}, ${endX} ${endY}`}
                    fill="none"
                    stroke={isSelected ? 'url(#amberLine)' : 'url(#cyanLine)'}
                    strokeWidth={isSelected ? '2.5' : '1.2'}
                    strokeDasharray={isSelected ? 'none' : '4 3'}
                    className="connector-path"
                  />
                );
              })}

              {/* Connector lines from Active Node toward the Right Inspector Pane */}
              <path
                d="M 580 260 C 660 260, 680 260, 740 260"
                fill="none"
                stroke="#ffb800"
                strokeWidth="2"
                strokeDasharray="3 3"
              />
            </svg>

            {/* Central Core Node (Reference Image 2 center orb) */}
            <div className="tree-core-node font-mono">
              <div className="core-node-orb" />
              <div className="core-node-label">
                <span className="core-title">PORTFOLIO_ROOT</span>
                <span className="core-sub">&lt;SCHEMA_v2&gt;</span>
              </div>
            </div>

            {/* Branching Category Nodes (Reference Image 2 category tiers) */}
            <div className="tree-category-column">
              {categories.map((cat) => {
                const isSelected = activeCategory === cat.id;
                const IconComponent = cat.icon;

                return (
                  <div
                    key={cat.id}
                    className={`tree-node-card ${isSelected ? 'tree-node-card--active' : ''}`}
                    onClick={() => setActiveCategory(cat.id)}
                    draggable
                    onDragStart={(e) => handleNodeDragStart(e, cat.id)}
                  >
                    <div className="tree-node-bullet" />
                    <IconComponent size={14} className="tree-node-icon" />
                    <span className="tree-node-name font-mono">{cat.label}</span>
                    {cat.count !== undefined && (
                      <span className="tree-node-count font-mono">[{cat.count}]</span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* If Projects folder selected: Fan out project sub-nodes */}
            {activeCategory === 'projects' && (
              <div className="tree-sub-column">
                <div className="sub-column-header font-mono">
                  <span>SUB_ENTITIES:</span>
                  <button className="add-node-mini-btn" onClick={handleAddProject} title="Add Project">
                    <Plus size={11} />
                  </button>
                </div>
                <div className="sub-nodes-list">
                  {projects.map((proj) => (
                    <div
                      key={proj.id}
                      className={`tree-leaf-node font-mono ${
                        selectedProjectId === proj.id ? 'tree-leaf-node--active' : ''
                      }`}
                      onClick={() => setSelectedProjectId(proj.id)}
                      draggable
                      onDragStart={(e) => handleNodeDragStart(e, 'projects', proj.id)}
                    >
                      <span className="leaf-bullet">▸</span>
                      <span className="leaf-title">{proj.title}</span>
                      <span className="leaf-cat">[{proj.category}]</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* RIGHT: Active Editor Inspector Station with Drag & Drop Box */}
        <section
          className={`hud-inspector-pane ${dragOverDropzone ? 'hud-inspector-pane--dragover' : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOverDropzone(true);
          }}
          onDragLeave={() => setDragOverDropzone(false)}
          onDrop={handleDropzoneDrop}
        >
          {/* Inspector Header */}
          <div className="inspector-header font-mono">
            <div className="inspector-title-wrap">
              <span className="inspector-pill">INSPECTOR_STATION</span>
              <h2 className="inspector-heading">
                // ACTIVE_NODE: [{activeCategory.toUpperCase()}]
              </h2>
            </div>
            <div className="inspector-telemetry">
              <span>TARGET_ID: {activeCategory === 'projects' ? selectedProject?.id : 'ROOT_CONF'}</span>
            </div>
          </div>

          {/* Status Message Notification Bar */}
          {saveStatus && (
            <div className="hud-save-banner font-mono">
              <CheckCircle2 size={13} />
              <span>{saveStatus}</span>
            </div>
          )}

          {/* Form Content based on Active Category */}
          <div className="inspector-body">
            {/* 1. IDENTITY & PROFILE */}
            {activeCategory === 'identity' && (
              <div className="inspector-form-grid">
                {/* Drag & Drop Photo Upload Zone */}
                <div className="form-item form-item--full">
                  <label className="font-mono field-label">
                    PROFILE_PORTRAIT // [DRAG &amp; DROP PHOTO HERE OR CLICK]
                  </label>
                  <div className="photo-dropzone">
                    <div className="photo-preview-wrap">
                      <img
                        src={config.profileImage || '/src/assets/images/profile.png'}
                        alt="Current Profile"
                        className="photo-preview-img"
                      />
                      {uploading && <div className="photo-upload-overlay font-mono">UPLOADING...</div>}
                    </div>

                    <div className="photo-dropzone-actions font-mono">
                      <p className="dropzone-text">
                        Drag image file into this box, or select a file from disk.
                      </p>
                      <label className="hud-upload-btn">
                        <Upload size={13} />
                        <span>SELECT LOCAL PHOTO</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileInputChange}
                          style={{ display: 'none' }}
                        />
                      </label>
                      <span className="file-path-hint">
                        CURRENT_PATH: {config.profileImage || '/src/assets/images/profile.png'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="form-item">
                  <label className="font-mono field-label">DEVELOPER_NAME</label>
                  <input
                    type="text"
                    className="hud-input font-mono"
                    value={config.name}
                    onChange={(e) => setConfig({ ...config, name: e.target.value })}
                  />
                </div>

                <div className="form-item">
                  <label className="font-mono field-label">PRIMARY_ROLE</label>
                  <input
                    type="text"
                    className="hud-input font-mono"
                    value={config.role}
                    onChange={(e) => setConfig({ ...config, role: e.target.value })}
                  />
                </div>

                <div className="form-item">
                  <label className="font-mono field-label">LOCATION_GEO</label>
                  <input
                    type="text"
                    className="hud-input font-mono"
                    value={config.location}
                    onChange={(e) => setConfig({ ...config, location: e.target.value })}
                  />
                </div>

                <div className="form-item">
                  <label className="font-mono field-label">STATUS_AVAILABILITY_LABEL</label>
                  <input
                    type="text"
                    className="hud-input font-mono"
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
            )}

            {/* 2. HERO HEADLINES */}
            {activeCategory === 'hero' && (
              <div className="inspector-form-grid">
                <div className="form-item form-item--full">
                  <label className="font-mono field-label">HERO_EYEBROW_TAG</label>
                  <input
                    type="text"
                    className="hud-input font-mono"
                    value={config.hero.eyebrow}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        hero: { ...config.hero, eyebrow: e.target.value },
                      })
                    }
                  />
                </div>

                <div className="form-item">
                  <label className="font-mono field-label">HEADLINE_PART_1 (SERIF MAIN)</label>
                  <input
                    type="text"
                    className="hud-input font-mono"
                    value={config.hero.headlinePart1}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        hero: { ...config.hero, headlinePart1: e.target.value },
                      })
                    }
                  />
                </div>

                <div className="form-item">
                  <label className="font-mono field-label">HEADLINE_PART_2 (ITALIC ACCENT)</label>
                  <input
                    type="text"
                    className="hud-input font-mono"
                    value={config.hero.headlinePart2}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        hero: { ...config.hero, headlinePart2: e.target.value },
                      })
                    }
                  />
                </div>

                <div className="form-item form-item--full">
                  <label className="font-mono field-label">SUPPORTING_DESCRIPTION</label>
                  <textarea
                    rows={4}
                    className="hud-input hud-textarea font-mono"
                    value={config.hero.description}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        hero: { ...config.hero, description: e.target.value },
                      })
                    }
                  />
                </div>

                <div className="form-item">
                  <label className="font-mono field-label">PRIMARY_CTA_LABEL</label>
                  <input
                    type="text"
                    className="hud-input font-mono"
                    value={config.hero.ctaPrimary}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        hero: { ...config.hero, ctaPrimary: e.target.value },
                      })
                    }
                  />
                </div>

                <div className="form-item">
                  <label className="font-mono field-label">SECONDARY_CTA_LABEL</label>
                  <input
                    type="text"
                    className="hud-input font-mono"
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
            )}

            {/* 3. PROJECTS SHOWCASE */}
            {activeCategory === 'projects' && selectedProject && (
              <div className="inspector-form-grid">
                {/* Active Project Switcher Toolbar */}
                <div className="project-switcher-bar form-item--full font-mono">
                  <span className="active-proj-tag">CURRENT: [{selectedProject.title}]</span>
                  <div className="project-bar-actions">
                    <button className="hud-btn hud-btn--add" onClick={handleAddProject}>
                      <Plus size={12} />
                      <span>NEW PROJECT</span>
                    </button>
                    <button
                      className="hud-btn hud-btn--danger"
                      onClick={() => handleDeleteProject(selectedProject.id)}
                    >
                      <Trash2 size={12} />
                      <span>DELETE</span>
                    </button>
                  </div>
                </div>

                {/* Project Image Drag & Drop */}
                <div className="form-item form-item--full">
                  <label className="font-mono field-label">
                    PROJECT_IMAGE_THUMBNAIL // [DRAG &amp; DROP REPLACEMENT SCREENSHOT HERE]
                  </label>
                  <div className="photo-dropzone">
                    <div className="photo-preview-wrap project-preview-wrap">
                      <img
                        src={selectedProject.image}
                        alt={selectedProject.title}
                        className="photo-preview-img"
                      />
                      {uploading && <div className="photo-upload-overlay font-mono">UPLOADING...</div>}
                    </div>

                    <div className="photo-dropzone-actions font-mono">
                      <p className="dropzone-text">
                        Drag screenshot/mockup file here or select file to upload to /uploads/
                      </p>
                      <label className="hud-upload-btn">
                        <Upload size={13} />
                        <span>UPLOAD SCREENSHOT</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileInputChange}
                          style={{ display: 'none' }}
                        />
                      </label>
                      <span className="file-path-hint">PATH: {selectedProject.image}</span>
                    </div>
                  </div>
                </div>

                <div className="form-item">
                  <label className="font-mono field-label">PROJECT_TITLE</label>
                  <input
                    type="text"
                    className="hud-input font-mono"
                    value={selectedProject.title}
                    onChange={(e) => updateSelectedProject('title', e.target.value)}
                  />
                </div>

                <div className="form-item">
                  <label className="font-mono field-label">CATEGORY</label>
                  <select
                    className="hud-input font-mono hud-select"
                    value={selectedProject.category}
                    onChange={(e) => updateSelectedProject('category', e.target.value)}
                  >
                    <option value="Web App">Web App</option>
                    <option value="Game Dev">Game Dev</option>
                    <option value="Engineering">Engineering</option>
                    <option value="Creative Coding">Creative Coding</option>
                    <option value="UI/UX">UI/UX</option>
                  </select>
                </div>

                <div className="form-item form-item--full">
                  <label className="font-mono field-label">ONE_LINE_TAGLINE</label>
                  <input
                    type="text"
                    className="hud-input font-mono"
                    value={selectedProject.tagline}
                    onChange={(e) => updateSelectedProject('tagline', e.target.value)}
                  />
                </div>

                <div className="form-item form-item--full">
                  <label className="font-mono field-label">DETAILED_DESCRIPTION</label>
                  <textarea
                    rows={3}
                    className="hud-input hud-textarea font-mono"
                    value={selectedProject.description}
                    onChange={(e) => updateSelectedProject('description', e.target.value)}
                  />
                </div>

                <div className="form-item">
                  <label className="font-mono field-label">YEAR</label>
                  <input
                    type="text"
                    className="hud-input font-mono"
                    value={selectedProject.year}
                    onChange={(e) => updateSelectedProject('year', e.target.value)}
                  />
                </div>

                <div className="form-item">
                  <label className="font-mono field-label">REAL_METRIC_LABEL (OPTIONAL)</label>
                  <input
                    type="text"
                    className="hud-input font-mono"
                    value={selectedProject.metrics || ''}
                    placeholder="e.g. Sub-15ms query speed"
                    onChange={(e) => updateSelectedProject('metrics', e.target.value)}
                  />
                </div>

                <div className="form-item">
                  <label className="font-mono field-label">LIVE_URL</label>
                  <input
                    type="text"
                    className="hud-input font-mono"
                    value={selectedProject.liveUrl || ''}
                    placeholder="https://..."
                    onChange={(e) => updateSelectedProject('liveUrl', e.target.value)}
                  />
                </div>

                <div className="form-item">
                  <label className="font-mono field-label">GITHUB_URL</label>
                  <input
                    type="text"
                    className="hud-input font-mono"
                    value={selectedProject.githubUrl || ''}
                    placeholder="https://github.com/..."
                    onChange={(e) => updateSelectedProject('githubUrl', e.target.value)}
                  />
                </div>

                <div className="form-item form-item--full">
                  <label className="font-mono field-label">TECH_STACK (COMMA SEPARATED)</label>
                  <input
                    type="text"
                    className="hud-input font-mono"
                    value={selectedProject.technologies.join(', ')}
                    onChange={(e) =>
                      updateSelectedProject(
                        'technologies',
                        e.target.value.split(',').map((t) => t.trim()).filter(Boolean)
                      )
                    }
                  />
                </div>
              </div>
            )}

            {/* 4. ABOUT & PHILOSOPHY */}
            {activeCategory === 'about' && (
              <div className="inspector-form-grid">
                <div className="form-item form-item--full">
                  <label className="font-mono field-label">EDITORIAL_HEADLINE_QUOTE</label>
                  <input
                    type="text"
                    className="hud-input font-mono"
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
                  <div key={pIdx} className="form-item form-item--full">
                    <label className="font-mono field-label">PARAGRAPH_0{pIdx + 1}</label>
                    <textarea
                      rows={3}
                      className="hud-input hud-textarea font-mono"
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
            )}

            {/* 5. SKILLS TOOLCHAIN */}
            {activeCategory === 'skills' && (
              <div className="inspector-form-grid">
                {config.skills.map((group, sIdx) => (
                  <div key={group.category} className="form-item form-item--full">
                    <label className="font-mono field-label">
                      GROUP [{group.category.toUpperCase()}]
                    </label>
                    <input
                      type="text"
                      className="hud-input font-mono"
                      value={group.skills.join(', ')}
                      onChange={(e) => {
                        const updatedSkills = [...config.skills];
                        updatedSkills[sIdx].skills = e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean);
                        setConfig({ ...config, skills: updatedSkills });
                      }}
                    />
                  </div>
                ))}
              </div>
            )}

            {/* 6. JOURNEY TIMELINE */}
            {activeCategory === 'journey' && (
              <div className="inspector-form-grid">
                {config.journey.map((item, jIdx) => (
                  <div key={jIdx} className="form-item form-item--full journey-item-editor">
                    <div className="journey-head font-mono">
                      <span>MILESTONE_0{jIdx + 1}</span>
                      <input
                        type="text"
                        className="hud-input-mini font-mono"
                        value={item.year}
                        onChange={(e) => {
                          const updated = [...config.journey];
                          updated[jIdx].year = e.target.value;
                          setConfig({ ...config, journey: updated });
                        }}
                      />
                    </div>
                    <input
                      type="text"
                      className="hud-input font-mono"
                      value={item.title}
                      placeholder="Title"
                      onChange={(e) => {
                        const updated = [...config.journey];
                        updated[jIdx].title = e.target.value;
                        setConfig({ ...config, journey: updated });
                      }}
                    />
                    <textarea
                      rows={2}
                      className="hud-input hud-textarea font-mono"
                      value={item.description}
                      placeholder="Description"
                      onChange={(e) => {
                        const updated = [...config.journey];
                        updated[jIdx].description = e.target.value;
                        setConfig({ ...config, journey: updated });
                      }}
                    />
                  </div>
                ))}
              </div>
            )}

            {/* 7. CONTACT CHANNELS */}
            {activeCategory === 'contact' && (
              <div className="inspector-form-grid">
                <div className="form-item form-item--full">
                  <label className="font-mono field-label">CALL_TO_ACTION_TITLE</label>
                  <input
                    type="text"
                    className="hud-input font-mono"
                    value={config.contact.headline}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        contact: { ...config.contact, headline: e.target.value },
                      })
                    }
                  />
                </div>

                <div className="form-item">
                  <label className="font-mono field-label">CONTACT_EMAIL</label>
                  <input
                    type="email"
                    className="hud-input font-mono"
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

                <div className="form-item">
                  <label className="font-mono field-label">GITHUB_PROFILE_URL</label>
                  <input
                    type="text"
                    className="hud-input font-mono"
                    value={config.contact.social.github}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        contact: {
                          ...config.contact,
                          social: { ...config.contact.social, github: e.target.value },
                        },
                      })
                    }
                  />
                </div>

                <div className="form-item">
                  <label className="font-mono field-label">LINKEDIN_PROFILE_URL</label>
                  <input
                    type="text"
                    className="hud-input font-mono"
                    value={config.contact.social.linkedin}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        contact: {
                          ...config.contact,
                          social: { ...config.contact.social, linkedin: e.target.value },
                        },
                      })
                    }
                  />
                </div>

                <div className="form-item">
                  <label className="font-mono field-label">TWITTER_PROFILE_URL</label>
                  <input
                    type="text"
                    className="hud-input font-mono"
                    value={config.contact.social.twitter || ''}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        contact: {
                          ...config.contact,
                          social: { ...config.contact.social, twitter: e.target.value },
                        },
                      })
                    }
                  />
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
