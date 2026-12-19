import { useEffect, useRef } from 'react';
import { Moon, Sun, Search, X, AlertCircle, RefreshCw, GraduationCap, AlertTriangle } from 'lucide-react';
import { useTheme } from '../context/ThemeContext.jsx';

export function Brand({ compact = false }) {
  return (
    <span className="brand-lockup">
      <span className="brand-mark"><GraduationCap size={21} strokeWidth={1.8} /></span>
      {!compact && <span className="brand-name">College<span>ERP</span></span>}
    </span>
  );
}

export function ThemeToggle({ className = '' }) {
  const { theme, toggleTheme } = useTheme();
  const dark = theme === 'academic-dark';
  return (
    <button className={`icon-button ${className}`} type="button" onClick={toggleTheme} aria-label={`Switch to ${dark ? 'light' : 'dark'} theme`} title={`Switch to ${dark ? 'light' : 'dark'} theme`}>
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

export function PageTitle({ eyebrow, title, description, actions }) {
  return (
    <header className="page-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="page-heading-actions">{actions}</div>}
    </header>
  );
}

export function LoadingState({ label = 'Loading records…' }) {
  return <div className="loading-state" role="status"><span className="spinner-border spinner-border-sm" />{label}</div>;
}

export function ErrorState({ error, retry }) {
  return (
    <div className="state-card error-state">
      <AlertCircle size={25} />
      <div><strong>We couldn’t load this information.</strong><p>{error}</p></div>
      {retry && <button className="button button-outline" onClick={retry}><RefreshCw size={15} /> Try again</button>}
    </div>
  );
}

export function EmptyState({ title = 'Nothing here yet', text = 'When there is information to show, it will appear here.' }) {
  return <div className="empty-state"><span className="empty-icon"><Search size={20} /></span><strong>{title}</strong><p>{text}</p></div>;
}

export function Modal({ title, children, onClose, wide = false }) {
  const closeButton = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', handleKeyDown);
    closeButton.current?.focus();
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className={`app-modal ${wide ? 'app-modal-wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-header"><h2 id="modal-title">{title}</h2><button ref={closeButton} className="icon-button" aria-label="Close dialog" onClick={onClose}><X size={18} /></button></div>
        <div className="modal-content">{children}</div>
      </section>
    </div>
  );
}

export function ConfirmDialog({ title, description, confirmLabel = 'Confirm', onConfirm, onCancel, busy = false }) {
  return <Modal title={title} onClose={onCancel}>
    <div className="confirm-content"><span className="confirm-icon"><AlertTriangle size={20} /></span><p>{description}</p><div className="form-actions"><button className="button button-outline" onClick={onCancel} disabled={busy}>Cancel</button><button className="button button-danger" onClick={onConfirm} disabled={busy}>{busy ? 'Working…' : confirmLabel}</button></div></div>
  </Modal>;
}

export function StatusBadge({ value }) {
  const key = String(value ?? 'UNKNOWN').toLowerCase().replaceAll('_', '-');
  return <span className={`status-badge status-${key}`}>{String(value ?? 'Unknown').replaceAll('_', ' ')}</span>;
}
