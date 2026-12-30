export function SkeletonView({ variant = 'today' }) {
  if (variant === 'lab') {
    return (
      <div className="skeleton-page" id="skeleton-loader" aria-busy="true" aria-label="Loading Lab">
        <div className="sk-stack">
          <div className="sk-bone sk-h1" style={{ width: '48%' }} />
          <div className="sk-bone sk-line" style={{ width: '74%' }} />
          <div className="sk-pill-row">
            <div className="sk-bone sk-pill" style={{ width: 92 }} />
            <div className="sk-bone sk-pill" style={{ width: 84 }} />
            <div className="sk-bone sk-pill" style={{ width: 108 }} />
          </div>
        </div>

        <div className="sk-bone sk-subheading" style={{ width: '38%' }} />
        <div className="sk-card">
          <div className="sk-pill-row">
            <div className="sk-bone sk-pill" style={{ width: 52, height: 20 }} />
            <div className="sk-bone sk-pill" style={{ width: 112, height: 20 }} />
          </div>
          <div className="sk-bone sk-line" style={{ width: '64%', height: 15 }} />
          <div className="sk-bone sk-line" style={{ width: '82%' }} />
          <div className="sk-bone sk-bar" />
        </div>

        <div className="sk-bone sk-subheading" style={{ width: '44%' }} />
        <div className="sk-card sk-group-card">
          {[0, 1, 2].map((i) => (
            <div key={i} className="sk-row">
              <div className="sk-bone sk-sq-icon" />
              <div className="sk-row-copy">
                <div className="sk-bone sk-line" style={{ width: i === 1 ? '68%' : '76%', height: 14 }} />
                <div className="sk-bone sk-line" style={{ width: '54%' }} />
              </div>
              <div className="sk-bone sk-pill" style={{ width: 54, height: 26 }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'forum' || variant === 'library' || variant === 'store') {
    return (
      <div className="skeleton-page" id="skeleton-loader" aria-busy="true" aria-label={`Loading ${variant}`}>
        <div className="sk-stack">
          <div className="sk-bone sk-h1" style={{ width: '52%' }} />
          <div className="sk-bone sk-line" style={{ width: '78%' }} />
        </div>

        <div className="sk-bone sk-dock" />

        <div className="sk-bone sk-subheading" style={{ width: '42%' }} />
        {variant === 'store' || variant === 'library' ? (
          <div className="sk-grid-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="sk-book-tile">
                <div className="sk-bone sk-book-cover" />
                <div className="sk-bone sk-line" style={{ width: '88%' }} />
                <div className="sk-bone sk-line" style={{ width: '60%' }} />
              </div>
            ))}
          </div>
        ) : (
          <div className="sk-stack-lg">
            {[0, 1].map((i) => (
              <div key={i} className="sk-card">
                <div className="sk-row-head">
                  <div className="sk-bone sk-circle" style={{ width: 34, height: 34 }} />
                  <div className="sk-row-copy">
                    <div className="sk-bone sk-line" style={{ width: '44%', height: 13 }} />
                    <div className="sk-bone sk-line" style={{ width: '28%' }} />
                  </div>
                </div>
                <div className="sk-bone sk-line" style={{ width: '84%', height: 15 }} />
                <div className="sk-bone sk-line" style={{ width: '92%' }} />
                <div className="sk-bone sk-line" style={{ width: '66%' }} />
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Default: Today dashboard skeleton
  return (
    <div className="skeleton-page" id="skeleton-loader" aria-busy="true" aria-label="Loading dashboard">
      <div className="sk-today-head">
        <div className="sk-stack" style={{ flex: 1 }}>
          <div className="sk-bone sk-line" style={{ width: '42%' }} />
          <div className="sk-bone sk-h1" style={{ width: '76%' }} />
          <div className="sk-bone sk-line" style={{ width: '34%' }} />
        </div>
        <div className="sk-bone sk-pill" style={{ width: 60, height: 28 }} />
      </div>

      <div className="sk-stats-row">
        {[0, 1, 2].map((i) => (
          <div key={i} className="sk-card sk-stat-tile">
            <div className="sk-bone sk-sq-icon" />
            <div className="sk-bone sk-line" style={{ width: '68%' }} />
            <div className="sk-bone sk-h2" style={{ width: '54%' }} />
          </div>
        ))}
      </div>

      <div className="sk-bone sk-spotlight" />
      <div className="sk-bone sk-hero" />
    </div>
  );
}
