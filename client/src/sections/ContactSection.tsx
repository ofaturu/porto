import { useState, FormEvent } from 'react';
import { PortfolioConfig } from '../types';
import SectionHeading from '../components/common/SectionHeading';
import Button from '../components/common/Button';
import {
  Mail,
  Github,
  Linkedin,
  Twitter,
  Instagram,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
} from 'lucide-react';
import './ContactSection.css';

interface ContactSectionProps {
  contact: PortfolioConfig['contact'];
}

export default function ContactSection({ contact }: ContactSectionProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [emailCopied, setEmailCopied] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(contact.email).catch(() => {});
    setEmailCopied(true);
    setTimeout(() => setEmailCopied(false), 2000);
  };

  const validateForm = () => {
    if (!formData.name.trim()) return 'Please enter your name.';
    if (!formData.email.trim() || !formData.email.includes('@')) {
      return 'Please enter a valid email address.';
    }
    if (!formData.message.trim() || formData.message.length < 10) {
      return 'Message must be at least 10 characters long.';
    }
    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const error = validateForm();
    if (error) {
      setStatus('error');
      setStatusMessage(error);
      return;
    }

    setStatus('submitting');
    setStatusMessage('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        setStatus('success');
        setStatusMessage(data.message || 'Message validated and received successfully.');
        setFormData({ name: '', email: '', subject: '', message: '' });
      } else {
        setStatus('error');
        setStatusMessage(data.error || 'Failed to submit message. Please try again or use direct email.');
      }
    } catch {
      setStatus('error');
      setStatusMessage('Network connection to server failed. Please use direct email below.');
    }
  };

  return (
    <section className="contact-section section-spacing" id="contact">
      <div className="site-container">
        <SectionHeading
          index="04"
          category="COLLABORATE"
          title="Get In Touch"
          description="Initiate a dialogue for engineering collaborations, design consultations, or new projects."
        />

        <div className="contact-grid">
          {/* Direct Channels Column */}
          <div className="contact-info-col">
            <h3 className="contact-cta-title font-serif">
              {contact.headline}
            </h3>
            <p className="contact-cta-sub">
              {contact.subheadline}
            </p>

            <div className="contact-direct-link-wrap">
              <span className="label-caps">DIRECT INQUIRY</span>
              <div className="contact-email-row">
                <a
                  href={contact.social.email}
                  className="contact-email-link font-serif"
                >
                  <span>{contact.email}</span>
                  <ArrowUpRight size={20} />
                </a>
                <button
                  type="button"
                  className={`contact-copy-btn font-mono ${emailCopied ? 'contact-copy-btn--done' : ''}`}
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                >
                  {emailCopied ? <Check size={13} /> : <Copy size={13} />}
                  <span>{emailCopied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <div className="contact-social-block">
              <span className="label-caps">PROFILES &amp; CODE</span>
              <div className="contact-social-links">
                {contact.social.github && (
                  <a
                    href={contact.social.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-social-pill"
                    aria-label="GitHub Profile"
                  >
                    <Github size={15} />
                    <span>GitHub</span>
                  </a>
                )}
                {contact.social.linkedin && (
                  <a
                    href={contact.social.linkedin.trim()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-social-pill"
                    aria-label="LinkedIn Profile"
                  >
                    <Linkedin size={15} />
                    <span>LinkedIn</span>
                  </a>
                )}
                {contact.social.twitter && (
                  <a
                    href={contact.social.twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-social-pill"
                    aria-label="Twitter Profile"
                  >
                    <Twitter size={15} />
                    <span>Twitter</span>
                  </a>
                )}
                {contact.social.instagram && (
                  <a
                    href={contact.social.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-social-pill"
                    aria-label="Instagram Profile"
                  >
                    <Instagram size={15} />
                    <span>Instagram</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Validated Contact Form Column */}
          <div className="contact-form-col">
            <form className="contact-form" onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label htmlFor="contact-name" className="label-caps">
                  YOUR NAME <span className="req">*</span>
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  placeholder="e.g. Elena Rostova"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="contact-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="contact-email" className="label-caps">
                  EMAIL ADDRESS <span className="req">*</span>
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  placeholder="name@domain.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="contact-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="contact-subject" className="label-caps">
                  PROJECT SCOPE / TOPIC
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  placeholder="e.g. Architecture Consulting / Full-Stack Build"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="contact-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="contact-msg" className="label-caps">
                  MESSAGE <span className="req">*</span>
                </label>
                <textarea
                  id="contact-msg"
                  rows={4}
                  required
                  placeholder="Tell me about your timeline, project vision, or technical requirements..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="contact-input contact-textarea"
                />
              </div>

              {/* Status Message */}
              {status === 'success' && (
                <div className="contact-status contact-status--success" role="alert">
                  <CheckCircle2 size={16} />
                  <span>{statusMessage}</span>
                </div>
              )}

              {status === 'error' && (
                <div className="contact-status contact-status--error" role="alert">
                  <AlertCircle size={16} />
                  <span>{statusMessage}</span>
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={status === 'submitting'}
                icon={status === 'submitting' ? undefined : <Mail size={14} />}
              >
                {status === 'submitting' ? 'Verifying & Sending...' : 'Dispatch Message'}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
