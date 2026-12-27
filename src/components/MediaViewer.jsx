import { useState } from 'react';
import { ArrowClockwise, Crosshair, MagnifyingGlassPlus } from '@phosphor-icons/react';
import { CxrFindingsOverlay, EcgSvg } from './EcgSvg.jsx';

export function MediaViewer({ media, theme, onClose }) {
  const [zoom, setZoom] = useState(1);
  const [rotate, setRotate] = useState(0);
  const [findings, setFindings] = useState(false);

  return (
    <div
      className="viewer-overlay"
      id="viewer-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Clinical image viewer"
    >
      <div className="viewer-topbar">
        <strong className="viewer-title">{media.title}</strong>
        <button type="button" className="viewer-btn" id="btn-close-viewer" onClick={onClose}>
          Done
        </button>
      </div>

      <div className="viewer-canvas">
        <div
          className="viewer-stage"
          style={{ transform: `scale(${zoom}) rotate(${rotate}deg)` }}
        >
          {media.type === 'ecg' ? (
            <EcgSvg theme={theme} withFindings={findings} />
          ) : (
            <div style={{ position: 'relative', display: 'inline-block', maxWidth: '100%' }}>
              <img
                src={media.src}
                alt={media.title}
                style={{ display: 'block', width: '100%', maxHeight: '68vh', objectFit: 'contain' }}
              />
              {findings && <CxrFindingsOverlay />}
            </div>
          )}
        </div>
      </div>

      <div className="viewer-toolbar">
        <div className="viewer-toolbar-group">
          <button
            type="button"
            className={`viewer-btn ${zoom > 1 ? 'active' : ''}`}
            id="btn-zoom-cycle"
            onClick={() => setZoom((z) => (z === 1 ? 2 : z === 2 ? 3 : 1))}
          >
            <MagnifyingGlassPlus size={14} weight="bold" />
            <span>Zoom {zoom}×</span>
          </button>
          <button
            type="button"
            className={`viewer-btn ${rotate !== 0 ? 'active' : ''}`}
            id="btn-rotate-media"
            onClick={() => setRotate((r) => (r === 0 ? 90 : 0))}
          >
            <ArrowClockwise size={14} weight="bold" />
            <span>Rotate 90°</span>
          </button>
        </div>
        <button
          type="button"
          className={`viewer-btn ${findings ? 'active' : ''}`}
          id="btn-toggle-findings"
          onClick={() => setFindings((f) => !f)}
        >
          <Crosshair size={14} weight="bold" />
          <span>Findings</span>
        </button>
      </div>
    </div>
  );
}
