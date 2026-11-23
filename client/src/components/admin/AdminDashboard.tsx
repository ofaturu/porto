import { useState, useEffect, ChangeEvent } from 'react';
import { PortfolioConfig, Project } from '../../types';
import {
  Upload,
  Save,
  Plus,
  Trash2,
  CheckCircle2,
  RefreshCw,
  Volume2,
  VolumeX,
  X,
  ChevronLeft,
  ChevronRight,
  Shield,
  Zap,
  Award,
  Sparkles,
} from 'lucide-react';
import './AdminDashboard.css';

interface AdminDashboardProps {
  initialConfig: PortfolioConfig;
  initialProjects: Project[];
  onClose: () => void;
  onSaveSuccess: (updatedConfig: PortfolioConfig, updatedProjects: Project[]) => void;
}

export type ChapterId = 'identity' | 'hero' | 'projects' | 'about' | 'skills' | 'journey' | 'contact';

interface ChapterMeta {
  id: ChapterId;
  pageNumber: number;
  roman: string;
  title: string;
  subtitle: string;
  ribbonColor: string;
}

const CHAPTERS: ChapterMeta[] = [
  { id: 'identity', pageNumber: 1, roman: 'I', title: 'Character Sheet', subtitle: 'Profile & Guild Identity', ribbonColor: '#4a69bd' },
  { id: 'hero', pageNumber: 2, roman: 'II', title: 'Proclamation', subtitle: 'Headlines & Call to Arms', ribbonColor: '#e55039' },
  { id: 'projects', pageNumber: 3, roman: 'III', title: 'Quest Showcase', subtitle: 'Artifacts & Works Inventory', ribbonColor: '#20bf6b' },
  { id: 'about', pageNumber: 4, roman: 'IV', title: 'Ancient Lore', subtitle: 'Craft Philosophy & Story', ribbonColor: '#3867d6' },
  { id: 'skills', pageNumber: 5, roman: 'V', title: 'Talent Tree', subtitle: 'Toolchain & Arcane Masteries', ribbonColor: '#fa8231' },
  { id: 'journey', pageNumber: 6, roman: 'VI', title: 'Chronicle Log', subtitle: 'Quest Milestones & History', ribbonColor: '#8854d0' },
  { id: 'contact', pageNumber: 7, roman: 'VII', title: 'Guild Signals', subtitle: 'Messenger Inquiries & Links', ribbonColor: '#eb3b5a' },
];

export default function AdminDashboard({
  initialConfig,
  initialProjects,
  onClose,
  onSaveSuccess,
}: AdminDashboardProps) {
  const [config, setConfig] = useState<PortfolioConfig>(initialConfig);
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [activeCategory, setActiveCategory] = useState<ChapterId>('identity');
  const [pendingCategory, setPendingCategory] = useState<ChapterId>('identity');
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    initialProjects[0]?.id || ''
  );

  // 3D Flip Animation State
  const [isFlipping, setIsFlipping] = useState(false);
  const [flipDirection, setFlipDirection] = useState<'forward' | 'backward'>('forward');
  const [soundEnabled, setSoundEnabled] = useState(true);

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

  // Keyboard navigation: Left/Right Arrow to flip, Esc to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && !isFlipping) {
        goToNextChapter();
      } else if (e.key === 'ArrowLeft' && !isFlipping) {
        goToPrevChapter();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, isFlipping, activeCategory]);

  // Pure Web Audio API synthesized page rustle / flip sound
  const playPageFlipSound = () => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const bufferSize = Math.floor(ctx.sampleRate * 0.16); // 160ms burst
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        // Organic paper rustle curve
        const envelope = Math.sin((i / bufferSize) * Math.PI) * Math.exp(-i / (bufferSize * 0.6));
        data[i] = (Math.random() * 2 - 1) * envelope * 0.35;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(650, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(320, ctx.currentTime + 0.16);
      filter.Q.value = 1.1;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.16);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start();
    } catch {
      // Audio not supported or blocked by browser autoplay policy
    }
  };

  // Chapter navigation with realistic 3D page flip
  const flipToChapter = (targetId: ChapterId) => {
    if (targetId === activeCategory || isFlipping) return;

    const currentIndex = CHAPTERS.findIndex((c) => c.id === activeCategory);
    const targetIndex = CHAPTERS.findIndex((c) => c.id === targetId);
    const direction = targetIndex > currentIndex ? 'forward' : 'backward';

    setFlipDirection(direction);
    setPendingCategory(targetId);
    setIsFlipping(true);
    playPageFlipSound();

    setTimeout(() => {
      setActiveCategory(targetId);
      setIsFlipping(false);
    }, 550); // Matches CSS flip duration
  };

  const goToNextChapter = () => {
    const currentIndex = CHAPTERS.findIndex((c) => c.id === activeCategory);
    if (currentIndex < CHAPTERS.length - 1) {
      flipToChapter(CHAPTERS[currentIndex + 1].id);
    }
  };

  const goToPrevChapter = () => {
    const currentIndex = CHAPTERS.findIndex((c) => c.id === activeCategory);
    if (currentIndex > 0) {
      flipToChapter(CHAPTERS[currentIndex - 1].id);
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
          setSaveStatus(`INSCRIBED TO TOME // [${data.filename}]`);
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
    setSaveStatus('SEALING SCROLL // TRANSMITTING RUNES...');

    try {
      const resConfig = await fetch('/api/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });

      let projectsOk = true;
      for (const p of projects) {
        const resP = await fetch(`/api/projects/${p.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(p),
        });
        if (!resP.ok) projectsOk = false;
      }

      if (resConfig.ok && projectsOk) {
        setSaveStatus('TOME PERSISTED // STATE INSCRIBED TO DISK');
        onSaveSuccess(config, projects);
        setTimeout(() => setSaveStatus(null), 4000);
      } else {
        setSaveStatus('SEAL_FAILED // CHECK SERVER RUNES');
      }
    } catch {
      setSaveStatus('OFFLINE_REALM // CANNOT REACH BACKEND');
    } finally {
      setIsSaving(false);
    }
  };

  // Project management
  const selectedProject = projects.find((p) => p.id === selectedProjectId) || projects[0];

  const updateSelectedProject = (field: keyof Project, val: any) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === selectedProjectId ? { ...p, [field]: val } : p))
    );
  };

  const handleAddProject = () => {
    const newId = 'quest-' + Date.now().toString(36);
    const newProj: Project = {
      id: newId,
      title: 'New Quest Artifact',
      tagline: 'High-Impact Web Experience & Interface',
      description: 'Document the lore, engineering challenges, and technical triumphs here.',
      category: 'Web App',
      year: new Date().getFullYear().toString(),
      technologies: ['TypeScript', 'React', 'Node.js'],
      image: '/images/projects/aether.svg',
      featured: false,
    };
    setProjects((prev) => [newProj, ...prev]);
    setSelectedProjectId(newId);
    flipToChapter('projects');
  };

  const handleDeleteProject = (id: string) => {
    if (projects.length <= 1) {
      alert('The grimoire requires at least one quest artifact to remain.');
      return;
    }
    if (confirm('Banish this quest from the tome permanently?')) {
      const filtered = projects.filter((p) => p.id !== id);
      setProjects(filtered);
      setSelectedProjectId(filtered[0].id);
      fetch(`/api/projects/${id}`, { method: 'DELETE' });
    }
  };

  const currentChapter = CHAPTERS.find((c) => c.id === activeCategory) || CHAPTERS[0];
  const activeChapterIndex = CHAPTERS.findIndex((c) => c.id === activeCategory);

  // ==========================================
  // RENDER LEFT PAGE CONTENT
  // ==========================================
  const renderLeftPage = (cat: ChapterId) => {
    switch (cat) {
      case 'identity':
        return (
          <div className="parchment-sheet">
            {/* Ornate Header */}
            <div className="sheet-header">
              <div className="sheet-crest">
                <Shield size={16} className="crest-icon" />
                <span className="sheet-title-text">ADVENTURER PROFILE</span>
              </div>
              <span className="sheet-code font-pixel">LVL 99 ARCHITECT</span>
            </div>

            {/* Character Sheet Overview */}
            <div className="char-sheet-box">
              <div className="char-portrait-frame">
                <img
                  src={config.profileImage || '/src/assets/images/profile.png'}
                  alt={config.name}
                  className="char-portrait-img"
                />
                <label className="portrait-replace-badge font-pixel" title="Inscribe new portrait">
                  <Upload size={10} />
                  <span>EDIT</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileInputChange}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>

              <div className="char-stats-col">
                <div className="char-stat-row">
                  <span className="stat-label font-pixel">NAME:</span>
                  <span className="stat-value font-pixel-bold">{config.name}</span>
                </div>
                <div className="char-stat-row">
                  <span className="stat-label font-pixel">CLASS:</span>
                  <span className="stat-value">{config.role}</span>
                </div>
                <div className="char-stat-row">
                  <span className="stat-label font-pixel">REALM:</span>
                  <span className="stat-value">{config.location}</span>
                </div>
                <div className="char-stat-row">
                  <span className="stat-label font-pixel">STATUS:</span>
                  <span className="stat-value stat-value--avail">
                    {config.status.text || 'Ready for Quests'}
                  </span>
                </div>
              </div>
            </div>

            {/* Attribute Gauges matching retro RPG manual */}
            <div className="stats-bars-section">
              <div className="stat-meter">
                <div className="stat-meter-label font-pixel">
                  <span>HP // AVAILABILITY</span>
                  <span>100%</span>
                </div>
                <div className="meter-track">
                  <div className="meter-fill meter-fill--hp" style={{ width: '100%' }} />
                </div>
              </div>

              <div className="stat-meter">
                <div className="stat-meter-label font-pixel">
                  <span>MP // FRONTEND CRAFT</span>
                  <span>98%</span>
                </div>
                <div className="meter-track">
                  <div className="meter-fill meter-fill--mp" style={{ width: '98%' }} />
                </div>
              </div>

              <div className="stat-meter">
                <div className="stat-meter-label font-pixel">
                  <span>EXP // SYSTEMS ENGINEERING</span>
                  <span>95%</span>
                </div>
                <div className="meter-track">
                  <div className="meter-fill meter-fill--exp" style={{ width: '95%' }} />
                </div>
              </div>
            </div>

            {/* Bottom Inscription Box */}
            <div className="sheet-footer-box font-pixel">
              <span className="footer-box-title">GUIDE NOTE:</span>
              <p>
                Flip to the right page to modify developer attributes, title, realm, and availability text in real-time.
              </p>
            </div>
          </div>
        );

      case 'hero':
        return (
          <div className="parchment-sheet">
            <div className="sheet-header">
              <div className="sheet-crest">
                <Zap size={16} className="crest-icon" />
                <span className="sheet-title-text">QUEST PROCLAMATION</span>
              </div>
              <span className="sheet-code font-pixel">HERO BANNER</span>
            </div>

            {/* Proclamation Scroll Preview */}
            <div className="hero-scroll-preview">
              <div className="proclamation-ribbon font-pixel">
                {config.hero.eyebrow || 'AVAILABLE FOR HIRE'}
              </div>
              <h3 className="proclamation-heading">
                {config.hero.headlinePart1}{' '}
                <span className="italic-accent">{config.hero.headlinePart2}</span>
              </h3>
              <p className="proclamation-body">{config.hero.description}</p>

              <div className="proclamation-actions font-pixel">
                <span className="proclamation-btn proclamation-btn--pri">
                  {config.hero.ctaPrimary}
                </span>
                <span className="proclamation-btn proclamation-btn--sec">
                  {config.hero.ctaSecondary}
                </span>
              </div>
            </div>

            <div className="sheet-footer-box font-pixel">
              <span className="footer-box-title">BULLETIN LORE:</span>
              <p>
                This inscription appears upon the visitor&apos;s arrival. Edit the headline words and call-to-action buttons on the opposing leaf.
              </p>
            </div>
          </div>
        );

      case 'projects':
        return (
          <div className="parchment-sheet">
            <div className="sheet-header">
              <div className="sheet-crest">
                <Sparkles size={16} className="crest-icon" />
                <span className="sheet-title-text">QUEST INVENTORY</span>
              </div>
              <span className="sheet-code font-pixel">
                [{projects.length} ARTIFACTS]
              </span>
            </div>

            {/* Reference Image 2: Exact 3x4 Grid of 12 Item Slots */}
            <div className="item-slots-grid">
              {Array.from({ length: 12 }).map((_, slotIdx) => {
                const proj = projects[slotIdx];
                const isSelected = proj && proj.id === selectedProjectId;

                if (proj) {
                  return (
                    <div
                      key={proj.id}
                      className={`item-slot ${isSelected ? 'item-slot--active' : ''}`}
                      onClick={() => setSelectedProjectId(proj.id)}
                      title={`${proj.title} (${proj.category})`}
                    >
                      <img
                        src={proj.image}
                        alt={proj.title}
                        className="item-slot-thumb"
                        onError={(e) => {
                          // Fallback icon if image path is broken
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                      <div className="item-slot-badge font-pixel">
                        {slotIdx + 1}
                      </div>
                      {isSelected && <div className="slot-glow-ring" />}
                    </div>
                  );
                }

                // First empty slot offers "New Quest" action
                if (slotIdx === projects.length) {
                  return (
                    <div
                      key="add-slot"
                      className="item-slot item-slot--add"
                      onClick={handleAddProject}
                      title="Forge New Quest Artifact"
                    >
                      <Plus size={16} className="add-slot-icon" />
                      <span className="slot-add-text font-pixel">NEW</span>
                    </div>
                  );
                }

                // Empty aesthetic slots just like Image 2
                return (
                  <div key={`empty-${slotIdx}`} className="item-slot item-slot--empty">
                    <div className="empty-slot-notch" />
                  </div>
                );
              })}
            </div>

            {/* Bottom Card matching Image 2 bottom parchment box */}
            {selectedProject && (
              <div className="sheet-footer-box item-inspect-box">
                <div className="inspect-head">
                  <span className="inspect-title font-pixel-bold">
                    {selectedProject.title}
                  </span>
                  <span className="inspect-cat font-pixel">
                    [{selectedProject.category}]
                  </span>
                </div>
                <p className="inspect-tagline">{selectedProject.tagline}</p>
                <div className="inspect-chips font-pixel">
                  {selectedProject.technologies.slice(0, 3).map((tech) => (
                    <span key={tech} className="inspect-chip">
                      {tech}
                    </span>
                  ))}
                  {selectedProject.technologies.length > 3 && (
                    <span className="inspect-chip">
                      +{selectedProject.technologies.length - 3}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        );

      case 'about':
        return (
          <div className="parchment-sheet">
            <div className="sheet-header">
              <div className="sheet-crest">
                <Award size={16} className="crest-icon" />
                <span className="sheet-title-text">ANCIENT PHILOSOPHY</span>
              </div>
              <span className="sheet-code font-pixel">LORE MANIFESTO</span>
            </div>

            <div className="lore-page-excerpt">
              <div className="illuminated-quote">
                &ldquo;{config.about.headline}&rdquo;
              </div>
              <div className="scroll-dividers">
                <span>✦</span>
                <span className="divider-line" />
                <span>✦</span>
              </div>
              <div className="lore-preview-paragraphs">
                {config.about.paragraphs.map((p, idx) => (
                  <p key={idx} className="lore-para">
                    <span className="lore-initial font-pixel">[{idx + 1}]</span> {p}
                  </p>
                ))}
              </div>
            </div>

            <div className="sheet-footer-box font-pixel">
              <span className="footer-box-title">CHRONICLE TIP:</span>
              <p>
                Inscribe your core engineering principles, design ethos, and personal craft story on the facing page.
              </p>
            </div>
          </div>
        );

      case 'skills':
        return (
          <div className="parchment-sheet">
            <div className="sheet-header">
              <div className="sheet-crest">
                <Sparkles size={16} className="crest-icon" />
                <span className="sheet-title-text">RUNE SOCKET MATRIX</span>
              </div>
              <span className="sheet-code font-pixel">TOOLCHAIN</span>
            </div>

            <div className="rune-matrix-list">
              {config.skills.map((group) => (
                <div key={group.category} className="rune-group-card">
                  <div className="rune-group-head font-pixel">
                    <span className="rune-symbol">◆</span>
                    <span className="rune-name">{group.category.toUpperCase()}</span>
                    <span className="rune-count">({group.skills.length})</span>
                  </div>
                  <div className="rune-tags">
                    {group.skills.map((s) => (
                      <span key={s} className="rune-pill font-pixel">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="sheet-footer-box font-pixel">
              <span className="footer-box-title">FORGE TIP:</span>
              <p>
                Update skill categories or comma-separated technologies on the opposite page to re-socket the runes.
              </p>
            </div>
          </div>
        );

      case 'journey':
        return (
          <div className="parchment-sheet">
            <div className="sheet-header">
              <div className="sheet-crest">
                <Shield size={16} className="crest-icon" />
                <span className="sheet-title-text">CHRONICLE TIMELINE</span>
              </div>
              <span className="sheet-code font-pixel">MILESTONES</span>
            </div>

            <div className="timeline-parchment-list">
              {config.journey.map((item, jIdx) => (
                <div key={jIdx} className="timeline-node-entry">
                  <div className="timeline-year-badge font-pixel">
                    {item.year}
                  </div>
                  <div className="timeline-node-content">
                    <h4 className="timeline-node-title font-pixel-bold">
                      {item.title}
                    </h4>
                    <p className="timeline-node-desc">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="sheet-footer-box font-pixel">
              <span className="footer-box-title">CHRONICLE LOG:</span>
              <p>
                Add or edit career milestones and project breakthroughs on the right leaf.
              </p>
            </div>
          </div>
        );

      case 'contact':
        return (
          <div className="parchment-sheet">
            <div className="sheet-header">
              <div className="sheet-crest">
                <Zap size={16} className="crest-icon" />
                <span className="sheet-title-text">MESSENGER GUILD</span>
              </div>
              <span className="sheet-code font-pixel">SIGNALS</span>
            </div>

            <div className="contact-scroll-preview">
              <div className="contact-callout font-pixel">
                {config.contact.headline}
              </div>

              <div className="signal-parchment-items">
                <div className="signal-item">
                  <span className="signal-icon font-pixel">✉</span>
                  <span className="signal-value">{config.contact.email}</span>
                </div>
                <div className="signal-item">
                  <span className="signal-icon font-pixel">⌥</span>
                  <span className="signal-value">{config.contact.social.github}</span>
                </div>
                <div className="signal-item">
                  <span className="signal-icon font-pixel">✜</span>
                  <span className="signal-value">{config.contact.social.linkedin}</span>
                </div>
                {config.contact.social.twitter && (
                  <div className="signal-item">
                    <span className="signal-icon font-pixel">✦</span>
                    <span className="signal-value">{config.contact.social.twitter}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="sheet-footer-box font-pixel">
              <span className="footer-box-title">POSTMASTER NOTICE:</span>
              <p>
                Changes made to transmission channels will take effect immediately upon deploying changes.
              </p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  // ==========================================
  // RENDER RIGHT PAGE (THE INTERACTIVE EDITOR)
  // Matching Image 2's segmented parchment cards!
  // ==========================================
  const renderRightPage = (cat: ChapterId) => {
    switch (cat) {
      case 'identity':
        return (
          <div className="parchment-sheet parchment-sheet--editor">
            {/* Top Cards in Image 2: Developer Name & Primary Role */}
            <div className="editor-cards-row">
              <div className="editor-card editor-card--half">
                <label className="card-label font-pixel">DEVELOPER NAME</label>
                <input
                  type="text"
                  className="game-input font-pixel"
                  value={config.name}
                  onChange={(e) => setConfig({ ...config, name: e.target.value })}
                />
              </div>

              <div className="editor-card editor-card--half">
                <label className="card-label font-pixel">PRIMARY ROLE</label>
                <input
                  type="text"
                  className="game-input font-pixel"
                  value={config.role}
                  onChange={(e) => setConfig({ ...config, role: e.target.value })}
                />
              </div>
            </div>

            {/* Middle Wide Card in Image 2: Location & Availability */}
            <div className="editor-card editor-card--wide">
              <div className="editor-subgrid">
                <div className="subfield">
                  <label className="card-label font-pixel">REALM / LOCATION</label>
                  <input
                    type="text"
                    className="game-input font-pixel"
                    value={config.location}
                    onChange={(e) => setConfig({ ...config, location: e.target.value })}
                  />
                </div>
                <div className="subfield">
                  <label className="card-label font-pixel">AVAILABILITY STATUS</label>
                  <input
                    type="text"
                    className="game-input font-pixel"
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
            </div>

            {/* Bottom Card in Image 2: Inscribe Photo Dropzone */}
            <div
              className={`editor-card editor-card--action ${
                dragOverDropzone ? 'editor-card--dragover' : ''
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
              <div className="photo-editor-flex">
                <div className="photo-editor-left">
                  <label className="card-label font-pixel">
                    INSCRIBE NEW PORTRAIT // DROP PHOTO
                  </label>
                  <p className="photo-editor-sub font-pixel">
                    Drop PNG, JPG or WebP here, or browse local disk.
                  </p>
                </div>

                <label className="game-btn game-btn--wood font-pixel">
                  <Upload size={12} />
                  <span>SELECT FILE</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileInputChange}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>

              {uploading && (
                <div className="upload-banner font-pixel">
                  <RefreshCw size={12} className="spin" />
                  <span>ENGRAVING AVATAR TO DISK...</span>
                </div>
              )}
            </div>
          </div>
        );

      case 'hero':
        return (
          <div className="parchment-sheet parchment-sheet--editor">
            <div className="editor-card editor-card--wide">
              <label className="card-label font-pixel">HERO EYEBROW TAG</label>
              <input
                type="text"
                className="game-input font-pixel"
                value={config.hero.eyebrow}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    hero: { ...config.hero, eyebrow: e.target.value },
                  })
                }
              />
            </div>

            <div className="editor-cards-row">
              <div className="editor-card editor-card--half">
                <label className="card-label font-pixel">HEADLINE (PART 1)</label>
                <input
                  type="text"
                  className="game-input font-pixel"
                  value={config.hero.headlinePart1}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      hero: { ...config.hero, headlinePart1: e.target.value },
                    })
                  }
                />
              </div>
              <div className="editor-card editor-card--half">
                <label className="card-label font-pixel">ITALIC ACCENT (PART 2)</label>
                <input
                  type="text"
                  className="game-input font-pixel"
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

            <div className="editor-card editor-card--wide">
              <label className="card-label font-pixel">SUPPORTING DESCRIPTION</label>
              <textarea
                rows={3}
                className="game-input game-textarea"
                value={config.hero.description}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    hero: { ...config.hero, description: e.target.value },
                  })
                }
              />
            </div>

            <div className="editor-cards-row">
              <div className="editor-card editor-card--half">
                <label className="card-label font-pixel">PRIMARY CTA BUTTON</label>
                <input
                  type="text"
                  className="game-input font-pixel"
                  value={config.hero.ctaPrimary}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      hero: { ...config.hero, ctaPrimary: e.target.value },
                    })
                  }
                />
              </div>
              <div className="editor-card editor-card--half">
                <label className="card-label font-pixel">SECONDARY CTA BUTTON</label>
                <input
                  type="text"
                  className="game-input font-pixel"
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
        );

      case 'projects':
        if (!selectedProject) return null;
        return (
          <div className="parchment-sheet parchment-sheet--editor">
            {/* Top Toolbar: Active Project + Actions */}
            <div className="editor-project-toolbar font-pixel">
              <span className="active-quest-pill">
                QUEST #{projects.findIndex((p) => p.id === selectedProject.id) + 1}
              </span>
              <div className="quest-actions">
                <button
                  className="game-btn game-btn--wood game-btn--mini font-pixel"
                  onClick={handleAddProject}
                  title="Forge New Quest"
                >
                  <Plus size={11} />
                  <span>NEW</span>
                </button>
                <button
                  className="game-btn game-btn--danger game-btn--mini font-pixel"
                  onClick={() => handleDeleteProject(selectedProject.id)}
                  title="Banish Quest"
                >
                  <Trash2 size={11} />
                  <span>DELETE</span>
                </button>
              </div>
            </div>

            {/* Top Cards: Title & Category */}
            <div className="editor-cards-row">
              <div className="editor-card editor-card--half">
                <label className="card-label font-pixel">PROJECT TITLE</label>
                <input
                  type="text"
                  className="game-input font-pixel-bold"
                  value={selectedProject.title}
                  onChange={(e) => updateSelectedProject('title', e.target.value)}
                />
              </div>

              <div className="editor-card editor-card--half">
                <label className="card-label font-pixel">CATEGORY / DOMAIN</label>
                <select
                  className="game-input game-select font-pixel"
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
            </div>

            {/* Middle Card: One-line Tagline & Detailed Lore */}
            <div className="editor-card editor-card--wide">
              <label className="card-label font-pixel">ONE-LINE TAGLINE</label>
              <input
                type="text"
                className="game-input font-pixel"
                value={selectedProject.tagline}
                onChange={(e) => updateSelectedProject('tagline', e.target.value)}
              />
            </div>

            <div className="editor-card editor-card--wide">
              <label className="card-label font-pixel">DETAILED DESCRIPTION</label>
              <textarea
                rows={2}
                className="game-input game-textarea"
                value={selectedProject.description}
                onChange={(e) => updateSelectedProject('description', e.target.value)}
              />
            </div>

            {/* Technology Stack & Links */}
            <div className="editor-cards-row">
              <div className="editor-card editor-card--half">
                <label className="card-label font-pixel">TECHNOLOGIES (COMMA-SEP)</label>
                <input
                  type="text"
                  className="game-input font-pixel"
                  value={selectedProject.technologies.join(', ')}
                  onChange={(e) =>
                    updateSelectedProject(
                      'technologies',
                      e.target.value.split(',').map((t) => t.trim()).filter(Boolean)
                    )
                  }
                />
              </div>

              <div className="editor-card editor-card--half">
                <label className="card-label font-pixel">YEAR / CHRONO</label>
                <input
                  type="text"
                  className="game-input font-pixel"
                  value={selectedProject.year}
                  onChange={(e) => updateSelectedProject('year', e.target.value)}
                />
              </div>
            </div>

            {/* Bottom Action: Screenshot Upload Dropzone */}
            <div
              className={`editor-card editor-card--action ${
                dragOverDropzone ? 'editor-card--dragover' : ''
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
              <div className="photo-editor-flex">
                <div className="photo-editor-left">
                  <label className="card-label font-pixel">
                    SCREENSHOT ARTIFACT // DROP IMAGE
                  </label>
                  <span className="file-path-hint font-pixel">
                    PATH: {selectedProject.image}
                  </span>
                </div>

                <label className="game-btn game-btn--wood font-pixel">
                  <Upload size={12} />
                  <span>UPLOAD</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileInputChange}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>
            </div>
          </div>
        );

      case 'about':
        return (
          <div className="parchment-sheet parchment-sheet--editor">
            <div className="editor-card editor-card--wide">
              <label className="card-label font-pixel">CORE HEADLINE PHILOSOPHY</label>
              <input
                type="text"
                className="game-input font-pixel-bold"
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
              <div key={pIdx} className="editor-card editor-card--wide">
                <label className="card-label font-pixel">
                  PARAGRAPH 0{pIdx + 1}
                </label>
                <textarea
                  rows={2}
                  className="game-input game-textarea"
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
        );

      case 'skills':
        return (
          <div className="parchment-sheet parchment-sheet--editor">
            <div className="skills-scroll-list">
              {config.skills.map((group, sIdx) => (
                <div key={group.category} className="editor-card editor-card--wide">
                  <label className="card-label font-pixel">
                    DOMAIN // [{group.category.toUpperCase()}]
                  </label>
                  <input
                    type="text"
                    className="game-input font-pixel"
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
                  <div className="skill-count-sub font-pixel">
                    {group.skills.length} skills inscribed in this domain
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'journey':
        return (
          <div className="parchment-sheet parchment-sheet--editor">
            <div className="journey-editor-list">
              {config.journey.map((item, jIdx) => (
                <div key={jIdx} className="editor-card editor-card--wide">
                  <div className="journey-item-head font-pixel">
                    <span className="card-label">MILESTONE 0{jIdx + 1}</span>
                    <input
                      type="text"
                      className="game-input-mini font-pixel"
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
                    className="game-input font-pixel-bold"
                    value={item.title}
                    placeholder="Milestone Title"
                    onChange={(e) => {
                      const updated = [...config.journey];
                      updated[jIdx].title = e.target.value;
                      setConfig({ ...config, journey: updated });
                    }}
                  />
                  <textarea
                    rows={2}
                    className="game-input game-textarea"
                    value={item.description}
                    placeholder="Describe the milestone"
                    onChange={(e) => {
                      const updated = [...config.journey];
                      updated[jIdx].description = e.target.value;
                      setConfig({ ...config, journey: updated });
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        );

      case 'contact':
        return (
          <div className="parchment-sheet parchment-sheet--editor">
            <div className="editor-card editor-card--wide">
              <label className="card-label font-pixel">CALL TO ACTION INVITATION</label>
              <input
                type="text"
                className="game-input font-pixel"
                value={config.contact.headline}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    contact: { ...config.contact, headline: e.target.value },
                  })
                }
              />
            </div>

            <div className="editor-cards-row">
              <div className="editor-card editor-card--half">
                <label className="card-label font-pixel">TRANSMISSION EMAIL</label>
                <input
                  type="email"
                  className="game-input font-pixel"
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

              <div className="editor-card editor-card--half">
                <label className="card-label font-pixel">GITHUB REGISTRY URL</label>
                <input
                  type="text"
                  className="game-input font-pixel"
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
            </div>

            <div className="editor-cards-row">
              <div className="editor-card editor-card--half">
                <label className="card-label font-pixel">LINKEDIN PROFILE URL</label>
                <input
                  type="text"
                  className="game-input font-pixel"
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

              <div className="editor-card editor-card--half">
                <label className="card-label font-pixel">TWITTER / X HANDLE</label>
                <input
                  type="text"
                  className="game-input font-pixel"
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
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="game-guidebook-overlay">
      {/* Background Ambience / Desk Mat */}
      <div className="guidebook-backdrop" onClick={onClose} />

      <div className="guidebook-stage">
        {/* TOP STATUS BAR */}
        <div className="guidebook-topbar font-pixel">
          <div className="topbar-status">
            <span className="realm-indicator" />
            <span className="topbar-title">PORTFOLIO ADVENTURER GRIMOIRE // v2.0</span>
            <span className="realm-time-tag">TIME: {currentTime.slice(11, 19)} UTC</span>
          </div>

          <div className="topbar-controls">
            <button
              className="sound-toggle-btn"
              onClick={() => setSoundEnabled((prev) => !prev)}
              title={soundEnabled ? 'Mute Page Flip Sound' : 'Enable Page Flip Sound'}
            >
              {soundEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
              <span>{soundEnabled ? 'SFX ON' : 'SFX MUTED'}</span>
            </button>

            {saveStatus && (
              <div className="save-status-banner">
                <CheckCircle2 size={12} />
                <span>{saveStatus}</span>
              </div>
            )}
          </div>
        </div>

        {/* ========================================================
            THE MAIN OPEN BOOK STRUCTURE (Direct Reference to Image 2)
            ======================================================== */}
        <div className="tome-wrapper">
          {/* TOP WOODEN/LEATHER TABS (Image 2: Swords, Blue Book, Gear, Floppy Disk) */}
          <div className="tome-top-tabs">
            {/* Tab 1: Crossed Swords (Hero / Quests) */}
            <button
              className={`tome-tab tome-tab--swords ${
                activeCategory === 'hero' ? 'tome-tab--active' : ''
              }`}
              onClick={() => flipToChapter('hero')}
              title="Hero & Quest Headlines"
            >
              <div className="pixel-tab-icon pixel-tab-icon--swords">
                ⚔️
              </div>
              <span className="tab-tooltip font-pixel">HERO</span>
            </button>

            {/* Tab 2: Blue Book (Identity / Character Sheet) */}
            <button
              className={`tome-tab tome-tab--book ${
                activeCategory === 'identity' ? 'tome-tab--active' : ''
              }`}
              onClick={() => flipToChapter('identity')}
              title="Character Sheet & Identity"
            >
              <div className="pixel-tab-icon pixel-tab-icon--book">
                📖
              </div>
              <span className="tab-tooltip font-pixel">PROFILE</span>
            </button>

            {/* Tab 3: Gear (Skills / Toolchain) */}
            <button
              className={`tome-tab tome-tab--gear ${
                activeCategory === 'skills' ? 'tome-tab--active' : ''
              }`}
              onClick={() => flipToChapter('skills')}
              title="Skills & Toolchain"
            >
              <div className="pixel-tab-icon pixel-tab-icon--gear">
                ⚙️
              </div>
              <span className="tab-tooltip font-pixel">SKILLS</span>
            </button>

            {/* Tab 4: Floppy Disk (Save / Deploy to Disk!) */}
            <button
              className={`tome-tab tome-tab--save ${isSaving ? 'tome-tab--saving' : ''}`}
              onClick={handleDeployChanges}
              disabled={isSaving}
              title="Save & Inscribe All Changes to Disk"
            >
              <div className="pixel-tab-icon pixel-tab-icon--save">
                {isSaving ? <RefreshCw size={14} className="spin" /> : '💾'}
              </div>
              <span className="tab-tooltip font-pixel">SAVE</span>
            </button>
          </div>

          {/* THE BOOK BODY WITH 3D FLIP MECHANIC */}
          <div className="tome-body">
            {/* Outer Leather Binding & Gold Corners (Image 2) */}
            <div className="tome-leather-cover">
              <div className="gold-bracket bracket-tl" />
              <div className="gold-bracket bracket-bl" />
              <div className="gold-bracket bracket-tr" />
              <div className="gold-bracket bracket-br" />

              {/* Stacked parchment edges under the cover */}
              <div className="tome-pages-stack tome-pages-stack--left" />
              <div className="tome-pages-stack tome-pages-stack--right" />
            </div>

            {/* THE TWO OPEN PAGES (Inside the leather binding) */}
            <div className="tome-inner-spread">
              {/* LEFT PAGE */}
              <div className="tome-page tome-page--left">
                <div className="page-parchment-border">
                  <div className="filigree-corner filigree-tl" />
                  <div className="filigree-corner filigree-tr" />
                  <div className="filigree-corner filigree-bl" />
                  <div className="filigree-corner filigree-br" />

                  <div className="page-content-wrapper">
                    {renderLeftPage(
                      isFlipping && flipDirection === 'backward'
                        ? pendingCategory
                        : activeCategory
                    )}
                  </div>

                  {/* Left Page Dog-Ear & Navigation */}
                  <div className="page-bottom-nav font-pixel">
                    <button
                      className="page-turn-btn page-turn-btn--prev"
                      onClick={goToPrevChapter}
                      disabled={activeChapterIndex === 0 || isFlipping}
                      title="Turn to Previous Chapter (Left Arrow)"
                    >
                      <ChevronLeft size={12} />
                      <span>PREV</span>
                    </button>
                    <span className="page-num-indicator">
                      {currentChapter.roman}
                    </span>
                  </div>
                </div>
              </div>

              {/* CENTER SPINE GUTTER / BINDING CREASE */}
              <div className="tome-spine-crease">
                <div className="spine-stitch" />
                <div className="spine-shadow" />
                <div className="spine-stitch" />
              </div>

              {/* RIGHT PAGE */}
              <div className="tome-page tome-page--right">
                <div className="page-parchment-border">
                  <div className="filigree-corner filigree-tl" />
                  <div className="filigree-corner filigree-tr" />
                  <div className="filigree-corner filigree-bl" />
                  <div className="filigree-corner filigree-br" />

                  <div className="page-content-wrapper">
                    {renderRightPage(
                      isFlipping && flipDirection === 'forward'
                        ? pendingCategory
                        : activeCategory
                    )}
                  </div>

                  {/* Right Page Dog-Ear & Navigation */}
                  <div className="page-bottom-nav font-pixel page-bottom-nav--right">
                    <span className="page-num-indicator">
                      {currentChapter.pageNumber} / {CHAPTERS.length}
                    </span>
                    <button
                      className="page-turn-btn page-turn-btn--next"
                      onClick={goToNextChapter}
                      disabled={activeChapterIndex === CHAPTERS.length - 1 || isFlipping}
                      title="Turn to Next Chapter (Right Arrow)"
                    >
                      <span>NEXT</span>
                      <ChevronRight size={12} />
                    </button>
                  </div>
                </div>
              </div>

              {/* ========================================================
                  3D PAGE FLIPPER LEAF (Active strictly during animation)
                  ======================================================== */}
              {isFlipping && (
                <div className={`tome-flipper-leaf flipper-${flipDirection}`}>
                  {/* Front Face: The outgoing page */}
                  <div className="flipper-face flipper-face--front">
                    <div className="page-parchment-border">
                      {flipDirection === 'forward'
                        ? renderRightPage(activeCategory)
                        : renderLeftPage(activeCategory)}
                      <div className="flipper-shadow-overlay" />
                    </div>
                  </div>

                  {/* Back Face: The incoming page */}
                  <div className="flipper-face flipper-face--back">
                    <div className="page-parchment-border">
                      {flipDirection === 'forward'
                        ? renderLeftPage(pendingCategory)
                        : renderRightPage(pendingCategory)}
                      <div className="flipper-shadow-overlay flipper-shadow-overlay--reverse" />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* TOP-RIGHT PIXEL RED 'X' CLOSE BUTTON (Image 2 top right) */}
            <button
              className="tome-close-btn font-pixel"
              onClick={onClose}
              title="Close Guidebook & View Public Site (Esc)"
            >
              <X size={14} />
            </button>

            {/* RIGHT BOOKMARK RIBBONS (Directly from Image 2) */}
            <div className="tome-side-ribbons">
              {/* Ribbon 1: Red Ribbon (Mail / Contact) */}
              <button
                className={`side-ribbon ribbon-red ${
                  activeCategory === 'contact' ? 'side-ribbon--active' : ''
                }`}
                onClick={() => flipToChapter('contact')}
                title="Chapter VII: Messenger Signals (Contact)"
              >
                <div className="ribbon-icon">✉️</div>
                <span className="ribbon-tail" />
              </button>

              {/* Ribbon 2: Cyan/Blue Ribbon (Speech Bubble / About) */}
              <button
                className={`side-ribbon ribbon-blue ${
                  activeCategory === 'about' ? 'side-ribbon--active' : ''
                }`}
                onClick={() => flipToChapter('about')}
                title="Chapter IV: Ancient Lore (About)"
              >
                <div className="ribbon-icon">💬</div>
                <span className="ribbon-tail" />
              </button>

              {/* Ribbon 3: Green Ribbon (Gift Box / Projects) */}
              <button
                className={`side-ribbon ribbon-green ${
                  activeCategory === 'projects' ? 'side-ribbon--active' : ''
                }`}
                onClick={() => flipToChapter('projects')}
                title="Chapter III: Quest Showcase (Projects)"
              >
                <div className="ribbon-icon">🎁</div>
                <span className="ribbon-tail" />
              </button>

              {/* Ribbon 4: Yellow/Orange Ribbon (Star / Skills) */}
              <button
                className={`side-ribbon ribbon-orange ${
                  activeCategory === 'skills' ? 'side-ribbon--active' : ''
                }`}
                onClick={() => flipToChapter('skills')}
                title="Chapter V: Talent Tree (Skills)"
              >
                <div className="ribbon-icon">⭐</div>
                <span className="ribbon-tail" />
              </button>

              {/* Ribbon 5: Brown Ribbon (Backpack / Journey) */}
              <button
                className={`side-ribbon ribbon-brown ${
                  activeCategory === 'journey' ? 'side-ribbon--active' : ''
                }`}
                onClick={() => flipToChapter('journey')}
                title="Chapter VI: Chronicle Timeline (Journey)"
              >
                <div className="ribbon-icon">🎒</div>
                <span className="ribbon-tail" />
              </button>
            </div>
          </div>

          {/* BOTTOM TOME ACTIONS BAR */}
          <div className="tome-bottom-bar font-pixel">
            <div className="bottom-chapter-info">
              <span className="chapter-label">CHAPTER {currentChapter.roman}:</span>
              <span className="chapter-name">{currentChapter.title.toUpperCase()}</span>
              <span className="chapter-sub">[{currentChapter.subtitle}]</span>
            </div>

            <div className="bottom-action-buttons">
              <button
                className="game-btn game-btn--primary font-pixel"
                onClick={handleDeployChanges}
                disabled={isSaving}
              >
                {isSaving ? <RefreshCw size={12} className="spin" /> : <Save size={12} />}
                <span>{isSaving ? 'INSCRIBING...' : 'DEPLOY TO REALM'}</span>
              </button>

              <button
                className="game-btn game-btn--wood font-pixel"
                onClick={onClose}
              >
                <span>RETURN TO SITE</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
