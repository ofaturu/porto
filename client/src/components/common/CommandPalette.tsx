import { useEffect, useState, useMemo } from 'react';
import { PortfolioConfig, Project } from '../../types';
import { Search, ArrowUpRight, Copy, Check, FileText, X } from 'lucide-react';
import './CommandPalette.css';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  config: PortfolioConfig;
  projects: Project[];
  onSelectProject: (project: Project) => void;
  onOpenResume: () => void;
}

interface CommandItem {
  id: string;
  label: string;
  category: string;
  keywords: string;
  action: () => void;
  icon: 'jump' | 'copy' | 'resume' | 'project';
}

export default function CommandPalette({
  isOpen,
  onClose,
  config,
  projects,
  onSelectProject,
  onOpenResume,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const commands = useMemo<CommandItem[]>(() => {
    const jumpTo = (id: string) => {
      onClose();
      const el = document.getElementById(id);
      el?.scrollIntoView({ behavior: 'smooth' });
    };

    const baseActions: CommandItem[] = [
      {
        id: 'copy-email',
        label: copied ? `Copied: ${config.contact.email}` : `Copy Email (${config.contact.email})`,
        category: 'ACTION',
        keywords: 'email copy contact mail',
        icon: 'copy',
        action: () => {
          navigator.clipboard?.writeText(config.contact.email).catch(() => {});
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        },
      },
      {
        id: 'open-resume',
        label: 'Open Quick Resume / Print PDF',
        category: 'RESUME',
        keywords: 'cv resume pdf experience',
        icon: 'resume',
        action: () => {
          onClose();
          onOpenResume();
        },
      },
      {
        id: 'nav-works',
        label: 'Go to Selected Works',
        category: 'SECTION',
        keywords: 'work projects portfolio',
        icon: 'jump',
        action: () => jumpTo('works'),
      },
      {
        id: 'nav-about',
        label: 'Go to About & Technical Stack',
        category: 'SECTION',
        keywords: 'about skills stack expertise philosophy',
        icon: 'jump',
        action: () => jumpTo('about'),
      },
      {
        id: 'nav-journey',
        label: 'Go to Development Journey',
        category: 'SECTION',
        keywords: 'journey timeline history experience',
        icon: 'jump',
        action: () => jumpTo('journey'),
      },
      {
        id: 'nav-contact',
        label: 'Go to Contact & Inquiry',
        category: 'SECTION',
        keywords: 'contact message inquire social',
        icon: 'jump',
        action: () => jumpTo('contact'),
      },
    ];

    const projectItems: CommandItem[] = projects.map((proj) => ({
      id: `proj-${proj.id}`,
      label: `${proj.title} (${proj.year})`,
      category: proj.category.toUpperCase(),
      keywords: `${proj.title} ${proj.category} ${proj.technologies.join(' ')}`,
      icon: 'project',
      action: () => {
        onClose();
        onSelectProject(proj);
      },
    }));

    return [...baseActions, ...projectItems];
  }, [config.contact.email, projects, copied, onClose, onOpenResume, onSelectProject]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.keywords.toLowerCase().includes(q)
    );
  }, [commands, query]);

  if (!isOpen) return null;

  return (
    <div
      className="cmd-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Quick Command Palette"
    >
      <div className="cmd-container" onClick={(e) => e.stopPropagation()}>
        <div className="cmd-search-bar">
          <Search size={15} className="cmd-search-icon" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, jump to sections, copy email, or open CV..."
            className="cmd-input"
          />
          <button
            type="button"
            className="cmd-close-btn font-mono"
            onClick={onClose}
            aria-label="Close command palette"
          >
            <X size={14} />
          </button>
        </div>

        <div className="cmd-list">
          {filtered.length === 0 ? (
            <div className="cmd-empty font-mono">No matching command or project.</div>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                className="cmd-item"
                onClick={item.action}
              >
                <span className="cmd-item-left">
                  {item.icon === 'copy' && (copied ? <Check size={14} /> : <Copy size={14} />)}
                  {item.icon === 'resume' && <FileText size={14} />}
                  {(item.icon === 'jump' || item.icon === 'project') && <ArrowUpRight size={14} />}
                  <span className="cmd-item-label">{item.label}</span>
                </span>
                <span className="cmd-item-tag font-mono">{item.category}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
