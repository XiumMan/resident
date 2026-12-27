import { X } from '@phosphor-icons/react';

export function BottomSheet({ title, onClose, children }) {
  return (
    <div
      className="sheet-backdrop"
      id="sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sheet-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sheet-panel" id="sheet-panel">
        <div className="sheet-handle" aria-hidden="true" />
        <div className="sheet-head">
          <h2 className="sheet-title" id="sheet-title">{title}</h2>
          <button
            type="button"
            className="btn-icon"
            id="btn-close-sheet"
            aria-label="Close panel"
            onClick={onClose}
          >
            <X size={16} weight="bold" />
          </button>
        </div>
        <div className="sheet-body">{children}</div>
      </div>
    </div>
  );
}
