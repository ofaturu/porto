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
  ExternalLink,
  Copy,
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
  | 'journey'
  | 'contact';

interface SectionMeta {
  id: SectionId;
  code: string;
  label: string;
  summary: string;
}

const SECTIONS: SectionMeta[] = [
  { id: 'identity', code: 'MOD-01', label: 'IDENTITY', summary: 'Dossier & Portrait' },
  { id: 'hero', code: 'MOD-02', label: 'HERO', summary: 'Headline & CTAs' },
  { id: 'projects', code: 'MOD-03', label: 'PROJECTS', summary: 'Works & Wide Modal' },
  { id: 'about', code: 'MOD-04', label: 'ABOUT & STACK', summary: 'Bio, Values & Skills' },
  { id: 'journey', code: 'MOD-05', label: 'JOURNEY', summary: 'Timeline Milestones' },
  { id: 'contact', code: 'MOD-06', label: 'CONTACT', summary: 'Email & Social Links' },
];

export default function AdminDashboard({
  initialConfig,
  initialProjects,
  onClose,
  onSaveSuccess,
}: AdminDashboardProps) {
  const [config, setConfig] = useState<PortfolioConfig>(initialConfig);
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [activeSection, setActiveSection] = useState<SectionId>('projects');
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    initialProjects[0]?.id || ''
  );
  const [projectPreviewMode, setProjectPreviewMode] = useState<'card' | 'modal'>('card');
  const [focusedField, setFocusedField] = useState<string | null>(null);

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

  const isHighlighted = (key: string) => focusedField === key;

  // ==========================================
  // LEFT PANE: CLEAR BOLD EDIT BLOCKS
  // ==========================================
  const renderEditorPane = () => {
    switch (activeSection) {
      case 'identity':
        return (
          <div className="cms-blocks-stack">
            <section
              className={`cms-edit-block ${
                focusedField?.startsWith('id-') ? 'cms-edit-block--active' : ''
              }`}
            >
              <header className="cms-block-head">
                <span className="cms-block-title">BLOK 1 // IDENTITAS DOSSIER</span>
                <span className="cms-block-badge">HERO KIRI &amp; FOOTER</span>
              </header>
              <div className="cms-block-body">
                <div className="cms-field">
                  <label className="cms-label">NAMA DEVELOPER</label>
                  <input
                    type="text"
                    className="cms-input cms-input--bold"
                    value={config.name}
                    onFocus={() => setFocusedField('id-name')}
                    onBlur={() => setFocusedField(null)}
                    onChange={(e) => setConfig({ ...config, name: e.target.value })}
                  />
                </div>
                <div className="cms-field">
                  <label className="cms-label">ROLE / PROFESI UTAMA</label>
                  <input
                    type="text"
                    className="cms-input cms-input--bold"
                    value={config.role}
                    onFocus={() => setFocusedField('id-role')}
                    onBlur={() => setFocusedField(null)}
                    onChange={(e) => setConfig({ ...config, role: e.target.value })}
                  />
                </div>
                <div className="cms-field">
                  <label className="cms-label">LOKASI</label>
                  <input
                    type="text"
                    className="cms-input cms-input--bold"
                    value={config.location}
                    onFocus={() => setFocusedField('id-loc')}
                    onBlur={() => setFocusedField(null)}
                    onChange={(e) => setConfig({ ...config, location: e.target.value })}
                  />
                </div>
              </div>
            </section>

            <section
              className={`cms-edit-block ${
                dragOverDropzone ? 'cms-edit-block--drag' : ''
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
              <header className="cms-block-head">
                <span className="cms-block-title">BLOK 2 // FOTO PORTRAIT</span>
                <span className="cms-block-badge">PORTRAIT // ARCHIVE</span>
              </header>
              <div className="cms-block-body">
                <div className="cms-upload-box">
                  <div className="cms-upload-meta">
                    <strong>Ganti Foto Profil</strong>
                    <span>{config.profileImage || '/src/assets/images/profile.png'}</span>
                  </div>
                  <label className="spec-btn spec-btn--solid">
                    <Upload size={13} />
                    <span>{uploading ? 'UPLOADING...' : 'PILIH FOTO'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileInputChange}
                      style={{ display: 'none' }}
                    />
                  </label>
                </div>
              </div>
            </section>
          </div>
        );

      case 'hero':
        return (
          <div className="cms-blocks-stack">
            <section
              className={`cms-edit-block ${
                focusedField?.startsWith('hero-head') ? 'cms-edit-block--active' : ''
              }`}
            >
              <header className="cms-block-head">
                <span className="cms-block-title">BLOK 1 // JUDUL UTAMA (SMOOTH TYPING)</span>
                <span className="cms-block-badge">HERO HEADLINE</span>
              </header>
              <div className="cms-block-body">
                <div className="cms-field">
                  <label className="cms-label">BARIS 1 (TEKS NORMAL)</label>
                  <input
                    type="text"
                    className="cms-input cms-input--bold"
                    value={config.hero.headlinePart1}
                    onFocus={() => setFocusedField('hero-head1')}
                    onBlur={() => setFocusedField(null)}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        hero: { ...config.hero, headlinePart1: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="cms-field">
                  <label className="cms-label">BARIS 2 (TEKS ITALIC)</label>
                  <input
                    type="text"
                    className="cms-input cms-input--bold"
                    value={config.hero.headlinePart2}
                    onFocus={() => setFocusedField('hero-head2')}
                    onBlur={() => setFocusedField(null)}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        hero: { ...config.hero, headlinePart2: e.target.value },
                      })
                    }
                  />
                </div>
              </div>
            </section>

            <section
              className={`cms-edit-block ${
                focusedField?.startsWith('hero-copy') ? 'cms-edit-block--active' : ''
              }`}
            >
              <header className="cms-block-head">
                <span className="cms-block-title">BLOK 2 // DESKRIPSI &amp; TOMBOL CTA</span>
                <span className="cms-block-badge">HERO FOOTER</span>
              </header>
              <div className="cms-block-body">
                <div className="cms-field">
                  <label className="cms-label">DESKRIPSI SINGKAT</label>
                  <textarea
                    rows={3}
                    className="cms-input cms-textarea"
                    value={config.hero.description}
                    onFocus={() => setFocusedField('hero-copy-desc')}
                    onBlur={() => setFocusedField(null)}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        hero: { ...config.hero, description: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="cms-field-row">
                  <div className="cms-field">
                    <label className="cms-label">TOMBOL UTAMA</label>
                    <input
                      type="text"
                      className="cms-input cms-input--bold"
                      value={config.hero.ctaPrimary}
                      onFocus={() => setFocusedField('hero-copy-cta')}
                      onBlur={() => setFocusedField(null)}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          hero: { ...config.hero, ctaPrimary: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div className="cms-field">
                    <label className="cms-label">TOMBOL SEKUNDER</label>
                    <input
                      type="text"
                      className="cms-input cms-input--bold"
                      value={config.hero.ctaSecondary}
                      onFocus={() => setFocusedField('hero-copy-cta')}
                      onBlur={() => setFocusedField(null)}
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
            </section>
          </div>
        );

      case 'projects':
        return (
          <div className="cms-blocks-stack">
            {/* Compact Project Selector AT THE TOP — Zero Scroll! */}
            <section className="cms-edit-block">
              <header className="cms-block-head">
                <span className="cms-block-title">
                  PILIH PROJECT ({projects.length}) — KLIK UNTUK LANGSUNG EDIT
                </span>
                <button
                  type="button"
                  className="spec-btn spec-btn--mini spec-btn--solid"
                  onClick={handleAddProject}
                >
                  <Plus size={12} />
                  <span>BARU</span>
                </button>
              </header>
              <div className="cms-project-pills">
                {projects.map((p, idx) => {
                  const isSel = selectedProject && p.id === selectedProject.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      className={`cms-project-pill ${
                        isSel ? 'cms-project-pill--active' : ''
                      }`}
                      onClick={() => setSelectedProjectId(p.id)}
                    >
                      <span className="cms-pill-num">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="cms-pill-name">{p.title}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Active Project Bold Edit Blocks immediately below */}
            {selectedProject && (
              <section className="cms-edit-block cms-edit-block--active">
                <header className="cms-block-head">
                  <span className="cms-block-title">
                    SEDANG MENGEDIT: <strong>{selectedProject.title.toUpperCase()}</strong>
                  </span>
                  <button
                    type="button"
                    className="spec-btn spec-btn--mini spec-btn--danger"
                    onClick={() => handleDeleteProject(selectedProject.id)}
                  >
                    <Trash2 size={12} />
                    <span>HAPUS</span>
                  </button>
                </header>

                <div className="cms-block-body">
                  <div className="cms-field-row">
                    <div className="cms-field">
                      <label className="cms-label">JUDUL PROJECT</label>
                      <input
                        type="text"
                        className="cms-input cms-input--bold"
                        value={selectedProject.title}
                        onFocus={() => setFocusedField('proj-title')}
                        onBlur={() => setFocusedField(null)}
                        onChange={(e) =>
                          updateSelectedProject('title', e.target.value)
                        }
                      />
                    </div>
                    <div className="cms-field">
                      <label className="cms-label">KATEGORI</label>
                      <select
                        className="cms-input cms-input--bold"
                        value={selectedProject.category}
                        onFocus={() => setFocusedField('proj-meta')}
                        onBlur={() => setFocusedField(null)}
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
                    <div className="cms-field cms-field--narrow">
                      <label className="cms-label">TAHUN</label>
                      <input
                        type="text"
                        className="cms-input cms-input--bold"
                        value={selectedProject.year}
                        onFocus={() => setFocusedField('proj-meta')}
                        onBlur={() => setFocusedField(null)}
                        onChange={(e) =>
                          updateSelectedProject('year', e.target.value)
                        }
                      />
                    </div>
                  </div>

                  <div className="cms-field">
                    <label className="cms-label">TAGLINE SINGKAT (TAMPIL DI KARTU DEPAN)</label>
                    <input
                      type="text"
                      className="cms-input cms-input--bold"
                      value={selectedProject.tagline}
                      onFocus={() => setFocusedField('proj-tagline')}
                      onBlur={() => setFocusedField(null)}
                      onChange={(e) =>
                        updateSelectedProject('tagline', e.target.value)
                      }
                    />
                  </div>

                  <div className="cms-field">
                    <label className="cms-label">DESKRIPSI LENGKAP (TAMPIL DI MODAL MEMANJANG)</label>
                    <textarea
                      rows={3}
                      className="cms-input cms-textarea"
                      value={selectedProject.description}
                      onFocus={() => setFocusedField('proj-desc')}
                      onBlur={() => setFocusedField(null)}
                      onChange={(e) =>
                        updateSelectedProject('description', e.target.value)
                      }
                    />
                  </div>

                  <div className="cms-field-row">
                    <div className="cms-field">
                      <label className="cms-label">TEKNOLOGI (PISAH DENGAN KOMA)</label>
                      <input
                        type="text"
                        className="cms-input cms-input--bold"
                        value={selectedProject.technologies.join(', ')}
                        onFocus={() => setFocusedField('proj-tech')}
                        onBlur={() => setFocusedField(null)}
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
                    <div className="cms-field">
                      <label className="cms-label">METRICS / BADGE OPSIONAL</label>
                      <input
                        type="text"
                        className="cms-input"
                        placeholder="e.g. 60 FPS WebGL"
                        value={selectedProject.metrics || ''}
                        onFocus={() => setFocusedField('proj-title')}
                        onBlur={() => setFocusedField(null)}
                        onChange={(e) =>
                          updateSelectedProject('metrics', e.target.value)
                        }
                      />
                    </div>
                  </div>

                  <div className="cms-field-row">
                    <div className="cms-field">
                      <label className="cms-label">LIVE DEMO URL</label>
                      <input
                        type="text"
                        className="cms-input"
                        placeholder="https://..."
                        value={selectedProject.liveUrl || ''}
                        onChange={(e) =>
                          updateSelectedProject('liveUrl', e.target.value)
                        }
                      />
                    </div>
                    <div className="cms-field">
                      <label className="cms-label">GITHUB REPOSITORY URL</label>
                      <input
                        type="text"
                        className="cms-input"
                        placeholder="https://github.com/..."
                        value={selectedProject.githubUrl || ''}
                        onChange={(e) =>
                          updateSelectedProject('githubUrl', e.target.value)
                        }
                      />
                    </div>
                  </div>

                  <div
                    className={`cms-upload-box ${
                      dragOverDropzone ? 'cms-upload-box--drag' : ''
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
                    <div className="cms-upload-meta">
                      <strong>Gambar Thumbnail Project</strong>
                      <span>{selectedProject.image}</span>
                    </div>
                    <label className="spec-btn spec-btn--solid">
                      <Upload size={13} />
                      <span>{uploading ? 'UPLOADING...' : 'UPLOAD GAMBAR'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileInputChange}
                        style={{ display: 'none' }}
                      />
                    </label>
                  </div>
                </div>
              </section>
            )}
          </div>
        );

      case 'about':
        return (
          <div className="cms-blocks-stack">
            <section
              className={`cms-edit-block ${
                focusedField?.startsWith('about-') ? 'cms-edit-block--active' : ''
              }`}
            >
              <header className="cms-block-head">
                <span className="cms-block-title">BLOK 1 // FILOSOFI &amp; BIO SINGKAT</span>
                <span className="cms-block-badge">KOLOM KIRI HALAMAN</span>
              </header>
              <div className="cms-block-body">
                <div className="cms-field">
                  <label className="cms-label">KALIMAT UTAMA (HEADLINE QUOTE)</label>
                  <input
                    type="text"
                    className="cms-input cms-input--bold"
                    value={config.about.headline}
                    onFocus={() => setFocusedField('about-head')}
                    onBlur={() => setFocusedField(null)}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        about: { ...config.about, headline: e.target.value },
                      })
                    }
                  />
                </div>
                {config.about.paragraphs.slice(0, 2).map((para, pIdx) => (
                  <div key={pIdx} className="cms-field">
                    <label className="cms-label">PARAGRAF 0{pIdx + 1}</label>
                    <textarea
                      rows={2}
                      className="cms-input cms-textarea"
                      value={para}
                      onFocus={() => setFocusedField('about-para')}
                      onBlur={() => setFocusedField(null)}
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
            </section>

            <section
              className={`cms-edit-block ${
                focusedField?.startsWith('skill-') ? 'cms-edit-block--active' : ''
              }`}
            >
              <header className="cms-block-head">
                <span className="cms-block-title">BLOK 2 // TECHNICAL TOOLCHAIN</span>
                <span className="cms-block-badge">KOLOM KANAN HALAMAN</span>
              </header>
              <div className="cms-block-body">
                {config.skills.map((group, sIdx) => (
                  <div key={group.category} className="cms-field">
                    <label className="cms-label">
                      {group.category.toUpperCase()} ({group.skills.length} ITEM)
                    </label>
                    <input
                      type="text"
                      className="cms-input cms-input--bold"
                      value={group.skills.join(', ')}
                      onFocus={() => setFocusedField(`skill-${sIdx}`)}
                      onBlur={() => setFocusedField(null)}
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
                ))}
              </div>
            </section>
          </div>
        );

      case 'journey':
        return (
          <div className="cms-blocks-stack">
            {config.journey.map((item, jIdx) => (
              <section
                key={jIdx}
                className={`cms-edit-block ${
                  focusedField === `jrn-${jIdx}` ? 'cms-edit-block--active' : ''
                }`}
              >
                <header className="cms-block-head">
                  <span className="cms-block-title">
                    MILESTONE 0{jIdx + 1} // <strong>{item.year}</strong>
                  </span>
                  <span className="cms-block-badge">TIMELINE</span>
                </header>
                <div className="cms-block-body">
                  <div className="cms-field-row">
                    <div className="cms-field cms-field--narrow">
                      <label className="cms-label">TAHUN</label>
                      <input
                        type="text"
                        className="cms-input cms-input--bold"
                        value={item.year}
                        onFocus={() => setFocusedField(`jrn-${jIdx}`)}
                        onBlur={() => setFocusedField(null)}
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
                    <div className="cms-field">
                      <label className="cms-label">JUDUL MILESTONE</label>
                      <input
                        type="text"
                        className="cms-input cms-input--bold"
                        value={item.title}
                        onFocus={() => setFocusedField(`jrn-${jIdx}`)}
                        onBlur={() => setFocusedField(null)}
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
                  <div className="cms-field">
                    <label className="cms-label">PERAN / KONTEKS</label>
                    <input
                      type="text"
                      className="cms-input cms-input--bold"
                      value={item.role}
                      onFocus={() => setFocusedField(`jrn-${jIdx}`)}
                      onBlur={() => setFocusedField(null)}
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
                  <div className="cms-field">
                    <label className="cms-label">DESKRIPSI</label>
                    <textarea
                      rows={2}
                      className="cms-input cms-textarea"
                      value={item.description}
                      onFocus={() => setFocusedField(`jrn-${jIdx}`)}
                      onBlur={() => setFocusedField(null)}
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
              </section>
            ))}
          </div>
        );

      case 'contact':
        return (
          <div className="cms-blocks-stack">
            <section
              className={`cms-edit-block ${
                focusedField?.startsWith('cnt-head') ? 'cms-edit-block--active' : ''
              }`}
            >
              <header className="cms-block-head">
                <span className="cms-block-title">BLOK 1 // AJAKAN &amp; EMAIL UTAMA</span>
                <span className="cms-block-badge">DIRECT INQUIRY</span>
              </header>
              <div className="cms-block-body">
                <div className="cms-field">
                  <label className="cms-label">HEADLINE AJAKAN</label>
                  <input
                    type="text"
                    className="cms-input cms-input--bold"
                    value={config.contact.headline}
                    onFocus={() => setFocusedField('cnt-head')}
                    onBlur={() => setFocusedField(null)}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        contact: { ...config.contact, headline: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="cms-field">
                  <label className="cms-label">EMAIL (OTOMATIS BISA COPY 1-KLIK)</label>
                  <input
                    type="email"
                    className="cms-input cms-input--bold"
                    value={config.contact.email}
                    onFocus={() => setFocusedField('cnt-email')}
                    onBlur={() => setFocusedField(null)}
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
              </div>
            </section>

            <section
              className={`cms-edit-block ${
                focusedField === 'cnt-social' ? 'cms-edit-block--active' : ''
              }`}
            >
              <header className="cms-block-head">
                <span className="cms-block-title">BLOK 2 // TAUTAN SOSIAL MEDIA</span>
                <span className="cms-block-badge">PROFILES &amp; CODE</span>
              </header>
              <div className="cms-block-body">
                <div className="cms-field-row">
                  <div className="cms-field">
                    <label className="cms-label">GITHUB URL</label>
                    <input
                      type="text"
                      className="cms-input cms-input--bold"
                      value={config.contact.social.github}
                      onFocus={() => setFocusedField('cnt-social')}
                      onBlur={() => setFocusedField(null)}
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
                  <div className="cms-field">
                    <label className="cms-label">LINKEDIN URL</label>
                    <input
                      type="text"
                      className="cms-input cms-input--bold"
                      value={config.contact.social.linkedin}
                      onFocus={() => setFocusedField('cnt-social')}
                      onBlur={() => setFocusedField(null)}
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
                </div>
                <div className="cms-field-row">
                  <div className="cms-field">
                    <label className="cms-label">INSTAGRAM URL</label>
                    <input
                      type="text"
                      className="cms-input cms-input--bold"
                      value={config.contact.social.instagram || ''}
                      onFocus={() => setFocusedField('cnt-social')}
                      onBlur={() => setFocusedField(null)}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          contact: {
                            ...config.contact,
                            social: { ...config.contact.social, instagram: e.target.value },
                          },
                        })
                      }
                    />
                  </div>
                  <div className="cms-field">
                    <label className="cms-label">TWITTER / X HANDLE</label>
                    <input
                      type="text"
                      className="cms-input cms-input--bold"
                      value={config.contact.social.twitter || ''}
                      onFocus={() => setFocusedField('cnt-social')}
                      onBlur={() => setFocusedField(null)}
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
              </div>
            </section>
          </div>
        );

      default:
        return null;
    }
  };

  // ==========================================
  // RIGHT STICKY PANE: LIVE FRONTEND PREVIEW
  // ==========================================
  const renderLivePreviewPane = () => {
    switch (activeSection) {
      case 'identity':
        return (
          <div className="live-preview-paper">
            <div className="live-dossier-card">
              <div className="live-dossier-meta">
                <span>DOSSIER // 00</span>
                <span className={isHighlighted('id-loc') ? 'pv-hi' : ''}>
                  {config.location.toUpperCase()}
                </span>
              </div>
              <div className="live-dossier-img-wrap">
                <img
                  src={config.profileImage || '/src/assets/images/profile.png'}
                  alt={config.name}
                  className="live-dossier-img"
                />
                <span className="live-dossier-badge">PORTRAIT // ARCHIVE</span>
              </div>
              <div className="live-dossier-info">
                <div className="live-dossier-name-row">
                  <h3 className={`font-serif ${isHighlighted('id-name') ? 'pv-hi' : ''}`}>
                    {config.name}
                  </h3>
                  <span className={isHighlighted('id-loc') ? 'pv-hi' : ''}>
                    {config.location}
                  </span>
                </div>
                <p className={isHighlighted('id-role') ? 'pv-hi' : ''}>
                  {config.role}
                </p>
              </div>
            </div>
          </div>
        );

      case 'hero':
        return (
          <div className="live-preview-paper live-hero-preview">
            <h2 className="live-hero-title font-serif">
              <span className={isHighlighted('hero-head1') ? 'pv-hi' : ''}>
                {config.hero.headlinePart1}
              </span>
              <span className={`live-hero-italic ${isHighlighted('hero-head2') ? 'pv-hi' : ''}`}>
                {config.hero.headlinePart2}
              </span>
            </h2>
            <p className={`live-hero-desc ${isHighlighted('hero-copy-desc') ? 'pv-hi' : ''}`}>
              {config.hero.description}
            </p>
            <div className={`live-hero-ctas ${isHighlighted('hero-copy-cta') ? 'pv-hi' : ''}`}>
              <span className="live-btn-pri">{config.hero.ctaPrimary} ↓</span>
              <span className="live-btn-sec">{config.hero.ctaSecondary} ↗</span>
            </div>
          </div>
        );

      case 'projects':
        if (!selectedProject) return null;
        return (
          <div className="live-project-preview-wrap">
            <div className="live-preview-switcher">
              <button
                type="button"
                className={`spec-btn spec-btn--mini ${
                  projectPreviewMode === 'card' ? 'spec-btn--solid' : ''
                }`}
                onClick={() => setProjectPreviewMode('card')}
              >
                Tampilan Kartu
              </button>
              <button
                type="button"
                className={`spec-btn spec-btn--mini ${
                  projectPreviewMode === 'modal' ? 'spec-btn--solid' : ''
                }`}
                onClick={() => setProjectPreviewMode('modal')}
              >
                Tampilan Modal Memanjang
              </button>
            </div>

            {projectPreviewMode === 'card' ? (
              <div className="live-preview-paper">
                <div className="live-work-card">
                  <div className="live-work-media">
                    <img src={selectedProject.image} alt={selectedProject.title} />
                  </div>
                  <div className="live-work-body">
                    <div className={`live-work-meta ${isHighlighted('proj-meta') ? 'pv-hi' : ''}`}>
                      <span>{selectedProject.category.toUpperCase()}</span>
                      <span>{selectedProject.year}</span>
                    </div>
                    <h3 className={`live-work-title font-serif ${isHighlighted('proj-title') ? 'pv-hi' : ''}`}>
                      {selectedProject.title}
                    </h3>
                    <p className={`live-work-tagline ${isHighlighted('proj-tagline') ? 'pv-hi' : ''}`}>
                      {selectedProject.tagline}
                    </p>
                    <div className={`live-work-tags ${isHighlighted('proj-tech') ? 'pv-hi' : ''}`}>
                      {selectedProject.technologies.slice(0, 4).map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="live-preview-paper">
                <div className="live-modal-mini">
                  <div className="live-modal-mini-head">
                    <span>{selectedProject.category.toUpperCase()} / {selectedProject.year}</span>
                    <X size={13} />
                  </div>
                  <div className="live-modal-mini-grid">
                    <div className="live-modal-mini-media">
                      <img src={selectedProject.image} alt={selectedProject.title} />
                    </div>
                    <div className="live-modal-mini-body">
                      <h4 className={`font-serif ${isHighlighted('proj-title') ? 'pv-hi' : ''}`}>
                        {selectedProject.title}
                      </h4>
                      <p className={`live-modal-mini-tag ${isHighlighted('proj-tagline') ? 'pv-hi' : ''}`}>
                        {selectedProject.tagline}
                      </p>
                      <p className={`live-modal-mini-desc ${isHighlighted('proj-desc') ? 'pv-hi' : ''}`}>
                        {selectedProject.description}
                      </p>
                      <div className={`live-work-tags ${isHighlighted('proj-tech') ? 'pv-hi' : ''}`}>
                        {selectedProject.technologies.map((t) => (
                          <span key={t}>{t}</span>
                        ))}
                      </div>
                      {selectedProject.liveUrl && (
                        <span className="live-btn-pri live-btn-sm">
                          Launch Application <ExternalLink size={11} />
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        );

      case 'about':
        return (
          <div className="live-preview-paper live-about-preview">
            <h3 className={`live-about-quote font-serif ${isHighlighted('about-head') ? 'pv-hi' : ''}`}>
              &ldquo;{config.about.headline}&rdquo;
            </h3>
            <div className={`live-about-paras ${isHighlighted('about-para') ? 'pv-hi' : ''}`}>
              {config.about.paragraphs.slice(0, 2).map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
            <div className="live-skills-grid">
              {config.skills.map((group, idx) => (
                <div
                  key={group.category}
                  className={`live-skill-box ${
                    isHighlighted(`skill-${idx}`) ? 'pv-hi' : ''
                  }`}
                >
                  <strong>{group.category}</strong>
                  <span>{group.skills.join(' · ')}</span>
                </div>
              ))}
            </div>
          </div>
        );

      case 'journey':
        return (
          <div className="live-preview-paper live-journey-preview">
            {config.journey.map((item, idx) => (
              <div
                key={idx}
                className={`live-journey-row ${
                  isHighlighted(`jrn-${idx}`) ? 'pv-hi' : ''
                }`}
              >
                <span className="live-journey-year">{item.year}</span>
                <div>
                  <strong className="font-serif">{item.title}</strong>
                  <div className="live-journey-role">{item.role}</div>
                  <p>{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        );

      case 'contact':
        return (
          <div className="live-preview-paper live-contact-preview">
            <h3 className={`live-contact-head font-serif ${isHighlighted('cnt-head') ? 'pv-hi' : ''}`}>
              {config.contact.headline}
            </h3>
            <div className={`live-contact-email ${isHighlighted('cnt-email') ? 'pv-hi' : ''}`}>
              <span className="font-serif">{config.contact.email}</span>
              <span className="live-copy-chip">
                <Copy size={11} /> Copy
              </span>
            </div>
            <div className={`live-contact-socials ${isHighlighted('cnt-social') ? 'pv-hi' : ''}`}>
              {config.contact.social.github && <span>GitHub</span>}
              {config.contact.social.linkedin && <span>LinkedIn</span>}
              {config.contact.social.instagram && <span>Instagram</span>}
              {config.contact.social.twitter && <span>Twitter</span>}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div
      className="spec-cms-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio Studio Editor"
    >
      <div className="spec-cms-container">
        {/* HERO SPEC HEADER CARD (Photo 1 Aesthetic) */}
        <section className="spec-hero-card">
          <div className="spec-hero-left">
            <div className="spec-hero-ref">
              REF: PRT-CMS-2026 // {currentTime.slice(11, 19)} UTC
            </div>
            <h1 className="spec-hero-title">PORTFOLIO STUDIO</h1>
            <div className="spec-hero-rule" />
            <p className="spec-hero-subtitle">
              SYNCED LIVE EDITOR — EDIT DI KIRI, PREVIEW LANGSUNG DI KANAN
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
                <span>{isSaving ? 'MENYIMPAN...' : 'SAVE & DEPLOY'}</span>
              </button>

              <button
                type="button"
                className="spec-btn"
                onClick={onClose}
                title="Close Editor and Return to Site (Esc)"
              >
                <span>KEMBALI KE WEB</span>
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

            <svg className="spec-barcode" viewBox="0 0 220 44" aria-hidden="true">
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
                    <strong>{activeSectionMeta.label}</strong> — {activeSectionMeta.summary}
                  </span>
                )}
              </div>
            </div>

            <div className="spec-corner-l" aria-hidden="true" />
          </div>
        </section>

        {/* MODULE NAVIGATION TABS */}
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

        {/* SPLIT-PANE WORKSPACE: EDITOR LEFT + STICKY LIVE PREVIEW RIGHT */}
        <main className="cms-split-workspace">
          <div className="cms-editor-pane">{renderEditorPane()}</div>

          <aside className="cms-preview-pane" aria-label="Live Frontend Preview">
            <div className="cms-preview-card">
              <header className="cms-block-head">
                <span className="cms-block-title">
                  LIVE PREVIEW // <strong>{activeSectionMeta.label}</strong>
                </span>
                <span className="cms-block-badge">REAL-TIME</span>
              </header>
              <div className="cms-preview-stage spec-dot-grid">
                {renderLivePreviewPane()}
              </div>
            </div>
          </aside>
        </main>
      </div>
    </div>
  );
}
