import { AppMode } from '../types';

export type BadgeTone = 'neutral' | 'demo' | 'success' | 'danger' | 'panic';

export function StatusBadge({ label, tone = 'neutral' }: { label: string; tone?: BadgeTone }) {
  return <span className={`status-badge status-badge--${tone}`}>{label}</span>;
}

export function ModeSwitcher({
  mode,
  panicTheme = false,
  onChange,
}: {
  mode: AppMode;
  panicTheme?: boolean;
  onChange: (nextMode: AppMode) => void;
}) {
  return (
    <div
      className={`mode-switcher ${panicTheme ? 'mode-switcher--panic' : ''}`}
      role="group"
      aria-label="Перемикач режиму"
    >
      <button
        type="button"
        className={`mode-switcher__btn mode-switcher__btn--tourist ${
          mode === 'tourist' ? 'mode-switcher__btn--active-light' : ''
        }`}
        aria-pressed={mode === 'tourist'}
        onClick={() => onChange('tourist')}
      >
        Турист
      </button>
      <button
        type="button"
        className={`mode-switcher__btn mode-switcher__btn--lost ${
          mode === 'lost'
            ? panicTheme
              ? 'mode-switcher__btn--active-panic'
              : 'mode-switcher__btn--active-light'
            : ''
        }`}
        aria-pressed={mode === 'lost'}
        onClick={() => onChange('lost')}
      >
        Я загубився
      </button>
    </div>
  );
}

export function LoadingSkeleton({ title = 'Завантаження маршрутів...' }: { title?: string }) {
  return (
    <div className="skeleton-stack" aria-busy="true" aria-label={title}>
      <h2 className="section-heading">{title}</h2>
      <div className="skeleton-block" />
      <div className="skeleton-block" />
      <div className="skeleton-block" />
    </div>
  );
}

export function ToastBanner({
  tone,
  title,
  message,
  actionLabel,
  onAction,
}: {
  tone: 'error' | 'success';
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className={`alert-card alert-card--${tone}`} role="status">
      <p className="alert-card__title">{title}</p>
      <p className="alert-card__body">{message}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          className={`btn ${tone === 'error' ? 'btn--danger' : 'btn--primary'}`}
          onClick={onAction}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function ConfirmationModal({
  open,
  title,
  message,
  confirmLabel = 'Видалити',
  cancelLabel = 'Скасувати',
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirm-modal-title">
      <div className="modal-card">
        <h2 id="confirm-modal-title" className="card__title">
          {title}
        </h2>
        <p className="card__sub">{message}</p>
        <button type="button" className="btn btn--danger" onClick={onConfirm}>
          {confirmLabel}
        </button>
        <button type="button" className="btn btn--secondary" onClick={onCancel}>
          {cancelLabel}
        </button>
      </div>
    </div>
  );
}

export function EmptyStateCard({
  title,
  subtitle,
  actionLabel,
  onAction,
}: {
  title: string;
  subtitle: string;
  actionLabel: string;
  onAction: () => void;
}) {
  return (
    <div className="card">
      <h2 className="card__title">{title}</h2>
      <p className="card__sub">{subtitle}</p>
      <button type="button" className="btn btn--primary" onClick={onAction}>
        {actionLabel}
      </button>
    </div>
  );
}
