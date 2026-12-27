import { useRef } from 'react';
import { Headphones, Pause, Play, Sparkle, VideoCamera } from '@phosphor-icons/react';

function formatMMSS(sec) {
  const clamped = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(clamped / 60)).padStart(2, '0')}:${String(clamped % 60).padStart(2, '0')}`;
}

export function LearnView({ exam, es, onUpdateExamState, onOpenGlossary, showToast }) {
  const noteRefs = useRef({});
  const lec = exam.lecture;
  const progressPct = (es.videoTimeSec / lec.totalSeconds) * 100;
  const ic = lec.inlineCheck;

  const jumpToChapter = (ch, autoPlay = false) => {
    onUpdateExamState((prev) => ({
      ...prev,
      activeChapterId: ch.id,
      videoTimeSec: ch.time,
      videoPlaying: autoPlay ? true : prev.videoPlaying,
    }));
    noteRefs.current[ch.id]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleProseClick = (e) => {
    const termBtn = e.target.closest('.term-link');
    if (termBtn && termBtn.dataset.term) {
      onOpenGlossary(termBtn.dataset.term);
    }
  };

  const cycleSpeed = () => {
    const speeds = [1, 1.25, 1.5, 2];
    const next = speeds[(speeds.indexOf(es.videoSpeed) + 1) % speeds.length];
    onUpdateExamState((prev) => ({ ...prev, videoSpeed: next }));
  };

  return (
    <section aria-label="Learn video and smart notes">
      <div className="phead">
        <h1>Learn</h1>
        <p>{exam.name} · Synced micro-lecture &amp; smart notes</p>
      </div>

      {/* Squircle Video / Audio-Only Dock */}
      <div className="video-dock">
        {es.audioOnly ? (
          <div className="audio-dock-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div>
                <div style={{ fontSize: 10.5, fontWeight: 700, color: '#2EE6B0', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                  Commute Audio-Only
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, marginTop: 2 }}>{lec.title}</div>
              </div>
              <button
                type="button"
                className="video-ctrl-pill active"
                onClick={() => {
                  onUpdateExamState((prev) => ({ ...prev, audioOnly: false }));
                  showToast('Video player restored');
                }}
              >
                <VideoCamera size={13} weight="bold" />
                <span>Video</span>
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                type="button"
                className="video-play-btn"
                aria-label={es.videoPlaying ? 'Pause' : 'Play'}
                onClick={() => onUpdateExamState((prev) => ({ ...prev, videoPlaying: !prev.videoPlaying }))}
              >
                {es.videoPlaying ? <Pause size={15} weight="fill" /> : <Play size={15} weight="fill" />}
              </button>
              <div className={`audio-wave ${es.videoPlaying ? 'playing' : ''}`}>
                <span /><span /><span /><span /><span /><span /><span />
              </div>
              <span className="mono" style={{ fontSize: 11, marginLeft: 'auto', color: '#CBD5E1' }}>
                {formatMMSS(es.videoTimeSec)} / {formatMMSS(lec.totalSeconds)}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="button" className="video-ctrl-pill" onClick={cycleSpeed}>{es.videoSpeed}×</button>
              <button
                type="button"
                className={`video-ctrl-pill ${es.trimSilences ? 'active' : ''}`}
                onClick={() => onUpdateExamState((prev) => ({ ...prev, trimSilences: !prev.trimSilences }))}
              >
                Trim Silences
              </button>
            </div>
          </div>
        ) : (
          <div className="video-stage">
            <img src={lec.thumbnail} alt={lec.title} />
            <div className="video-scrim">
              <div className="video-top-row">
                <span className="video-badge">{lec.speaker}</span>
                <button
                  type="button"
                  className="video-ctrl-pill"
                  onClick={() => {
                    onUpdateExamState((prev) => ({ ...prev, audioOnly: true }));
                    showToast('Audio-only commute mode on');
                  }}
                >
                  <Headphones size={13} weight="bold" />
                  <span>Audio</span>
                </button>
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 8 }}>
                  <button
                    type="button"
                    className="video-play-btn"
                    aria-label={es.videoPlaying ? 'Pause lecture' : 'Play lecture'}
                    onClick={() => onUpdateExamState((prev) => ({ ...prev, videoPlaying: !prev.videoPlaying }))}
                  >
                    {es.videoPlaying ? <Pause size={15} weight="fill" /> : <Play size={15} weight="fill" />}
                  </button>
                  <div
                    className="video-progress"
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                      onUpdateExamState((prev) => ({ ...prev, videoTimeSec: ratio * lec.totalSeconds }));
                    }}
                  >
                    <div className="video-progress-fill" style={{ width: `${progressPct}%` }} />
                  </div>
                  <span className="mono" style={{ fontSize: 11, color: '#E2E8F0', whiteSpace: 'nowrap' }}>
                    {formatMMSS(es.videoTimeSec)} / {formatMMSS(lec.totalSeconds)}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: '#FFFFFF' }}>{lec.title}</span>
                  <div style={{ display: 'flex', gap: 5 }}>
                    <button type="button" className="video-ctrl-pill" onClick={cycleSpeed}>{es.videoSpeed}×</button>
                    <button
                      type="button"
                      className={`video-ctrl-pill ${es.trimSilences ? 'active' : ''}`}
                      onClick={() => onUpdateExamState((prev) => ({ ...prev, trimSilences: !prev.trimSilences }))}
                    >
                      Trim
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Chapter Pill Strip */}
      <div className="chapter-strip">
        {lec.chapters.map((ch) => (
          <button
            key={ch.id}
            type="button"
            className={`chapter-pill ${es.activeChapterId === ch.id ? 'active' : ''}`}
            onClick={() => jumpToChapter(ch)}
          >
            <span className="mono" style={{ fontSize: 11 }}>{ch.label}</span>
            <span>{ch.short}</span>
          </button>
        ))}
      </div>

      {/* Synced Smart Notes */}
      <div className={es.buzzMode ? 'buzz-active' : ''}>
        <div className="notes-toolbar">
          <span className="section-label" style={{ margin: 0 }}>Synced Smart Notes</span>
          <button
            type="button"
            className={`buzz-toggle ${es.buzzMode ? 'active' : ''}`}
            aria-pressed={es.buzzMode}
            onClick={() => onUpdateExamState((prev) => ({ ...prev, buzzMode: !prev.buzzMode }))}
          >
            <Sparkle size={13} weight={es.buzzMode ? 'fill' : 'bold'} />
            <span>Buzzwords</span>
          </button>
        </div>

        {lec.chapters.map((ch) => (
          <article
            key={ch.id}
            ref={(el) => {
              noteRefs.current[ch.id] = el;
            }}
            className={`note-section ${es.activeChapterId === ch.id ? 'active-chapter' : ''}`}
          >
            <div className="note-section-head">
              <h3 className="note-section-title">{ch.title}</h3>
              <button
                type="button"
                className="note-ts-btn"
                onClick={() => jumpToChapter(ch, true)}
              >
                {ch.label}
              </button>
            </div>
            <p
              className="note-prose"
              onClick={handleProseClick}
              dangerouslySetInnerHTML={{ __html: ch.html }}
            />
          </article>
        ))}
      </div>

      {/* Inline Recall Check */}
      <div className="card" style={{ marginTop: 12 }}>
        <div className="section-label" style={{ marginTop: 0, color: 'var(--accent)' }}>
          15-Second Recall Check
        </div>
        <p style={{ fontSize: 13.5, fontWeight: 700, lineHeight: 1.45, margin: '0 0 10px' }}>
          {ic.prompt}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          {ic.options.map((opt, idx) => {
            const done = es.inlineCheckPicked !== null;
            const picked = es.inlineCheckPicked === idx;
            let style = { justifyContent: 'flex-start', textAlign: 'left', width: '100%' };
            if (done && idx === ic.correctIndex) {
              style = { ...style, background: 'var(--correct-soft)', borderColor: 'var(--correct)', color: 'var(--correct)' };
            } else if (done && picked) {
              style = { ...style, background: 'var(--danger-soft)', borderColor: 'var(--danger)', color: 'var(--danger)' };
            }
            return (
              <button
                key={opt}
                type="button"
                className="btn-secondary"
                style={style}
                onClick={() => onUpdateExamState((prev) => ({ ...prev, inlineCheckPicked: idx }))}
              >
                {opt}
              </button>
            );
          })}
        </div>
        {es.inlineCheckPicked !== null && (
          <p style={{ fontSize: 12.5, lineHeight: 1.48, color: 'var(--ink-secondary)', margin: '10px 0 0' }}>
            {ic.feedback}
          </p>
        )}
      </div>
    </section>
  );
}
