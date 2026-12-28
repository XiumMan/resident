import { useRef } from 'react';
import {
  ArrowLeft,
  BookmarkSimple,
  Headphones,
  Pause,
  Play,
  Sparkle,
  VideoCamera,
} from '@phosphor-icons/react';

function formatMMSS(sec) {
  const clamped = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(clamped / 60)).padStart(2, '0')}:${String(clamped % 60).padStart(2, '0')}`;
}

export function LearnView({
  course,
  courseState,
  onUpdateCourseState,
  onBackToCourses,
  onOpenGlossary,
  onSaveChapterNote,
  showToast,
}) {
  const noteRefs = useRef({});

  const chapters = course.chapters || [];
  const cs = {
    activeChapterId: chapters[0]?.id,
    videoTimeSec: chapters[0]?.time || 0,
    videoPlaying: false,
    videoSpeed: 1.25,
    trimSilences: true,
    audioOnly: false,
    buzzMode: false,
    inlineCheckPicked: null,
    ...courseState,
  };

  const progressPct = Math.min(100, (cs.videoTimeSec / Math.max(1, course.totalSeconds)) * 100);
  const ic = course.inlineCheck;

  const jumpToChapter = (ch, autoPlay = false) => {
    onUpdateCourseState((prev) => ({
      ...prev,
      activeChapterId: ch.id,
      videoTimeSec: ch.time,
      videoPlaying: autoPlay ? true : prev.videoPlaying,
    }));
    noteRefs.current[ch.id]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleProseClick = (e) => {
    const termBtn = e.target.closest('.term-link');
    if (termBtn && termBtn.dataset.term) {
      onOpenGlossary(termBtn.dataset.term);
    }
  };

  const cycleSpeed = () => {
    const speeds = [1, 1.25, 1.5, 2];
    const next = speeds[(speeds.indexOf(cs.videoSpeed) + 1) % speeds.length];
    onUpdateCourseState((prev) => ({ ...prev, videoSpeed: next }));
  };

  const handleScrub = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    onUpdateCourseState((prev) => ({ ...prev, videoTimeSec: ratio * course.totalSeconds }));
  };

  return (
    <section aria-label={course.title} id="learn-course-player">
      {/* Fixed Constant-Size Video/Audio Dock + Attached Chapter Strip */}
      <div className="video-fixed-dock" id="learn-video-dock">
        <div className="video-dock">
          {cs.audioOnly ? (
            <div className="audio-dock-card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 9.5, fontWeight: 700, color: '#2EE6B0', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                    Commute Audio · {course.category}
                  </div>
                  <div style={{ fontSize: 12.5, fontWeight: 700, marginTop: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {course.title}
                  </div>
                </div>
                <button
                  type="button"
                  className="video-ctrl-pill active"
                  onClick={() => {
                    onUpdateCourseState((prev) => ({ ...prev, audioOnly: false }));
                    showToast('Video player restored');
                  }}
                >
                  <VideoCamera size={12} weight="bold" />
                  <span>Video</span>
                </button>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  type="button"
                  className="video-play-btn"
                  aria-label={cs.videoPlaying ? 'Pause' : 'Play'}
                  onClick={() => onUpdateCourseState((prev) => ({ ...prev, videoPlaying: !prev.videoPlaying }))}
                >
                  {cs.videoPlaying ? <Pause size={13} weight="fill" /> : <Play size={13} weight="fill" />}
                </button>
                <div className={`audio-wave ${cs.videoPlaying ? 'playing' : ''}`}>
                  <span /><span /><span /><span /><span /><span />
                </div>
                <span className="tabular" style={{ fontSize: 10.5, marginLeft: 'auto', color: '#CBD5E1' }}>
                  {formatMMSS(cs.videoTimeSec)} / {formatMMSS(course.totalSeconds)}
                </span>
                <button type="button" className="video-ctrl-pill" onClick={cycleSpeed}>{cs.videoSpeed}×</button>
              </div>
            </div>
          ) : (
            <div className="video-stage">
              <img src={course.thumbnail} alt={course.title} />
              <div className="video-scrim">
                <div className="video-top-row">
                  <span className="video-badge">{course.speaker}, {course.speakerRole}</span>
                  <button
                    type="button"
                    className="video-ctrl-pill"
                    onClick={() => {
                      onUpdateCourseState((prev) => ({ ...prev, audioOnly: true }));
                      showToast('Audio-only commute mode on');
                    }}
                  >
                    <Headphones size={12} weight="bold" />
                    <span>Audio</span>
                  </button>
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <button
                      type="button"
                      className="video-play-btn"
                      aria-label={cs.videoPlaying ? 'Pause lecture' : 'Play lecture'}
                      onClick={() => onUpdateCourseState((prev) => ({ ...prev, videoPlaying: !prev.videoPlaying }))}
                    >
                      {cs.videoPlaying ? <Pause size={13} weight="fill" /> : <Play size={13} weight="fill" />}
                    </button>
                    <div className="video-progress" onClick={handleScrub}>
                      <div className="video-progress-fill" style={{ width: `${progressPct}%` }} />
                    </div>
                    <span className="tabular" style={{ fontSize: 10.5, color: '#E2E8F0', whiteSpace: 'nowrap' }}>
                      {formatMMSS(cs.videoTimeSec)} / {formatMMSS(course.totalSeconds)}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#FFFFFF', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {course.title}
                    </span>
                    <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                      <button type="button" className="video-ctrl-pill" onClick={cycleSpeed}>{cs.videoSpeed}×</button>
                      <button
                        type="button"
                        className={`video-ctrl-pill ${cs.trimSilences ? 'active' : ''}`}
                        onClick={() => onUpdateCourseState((prev) => ({ ...prev, trimSilences: !prev.trimSilences }))}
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

        {/* Attached Chapter Pills */}
        <div className="chapter-strip">
          {chapters.map((ch) => (
            <button
              key={ch.id}
              type="button"
              className={`chapter-pill ${cs.activeChapterId === ch.id ? 'active' : ''}`}
              onClick={() => jumpToChapter(ch)}
            >
              <span className="tabular" style={{ fontSize: 10.5 }}>{ch.label}</span>
              <span>{ch.short}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Constant-height flow spacer matched to the fixed video player dock */}
      <div className={`video-flow-spacer ${cs.audioOnly ? 'is-audio' : ''}`} aria-hidden="true" />

      {/* Synced Smart Notes + Back to Courses pill */}
      <div className={cs.buzzMode ? 'buzz-active' : ''} style={{ paddingTop: 6 }}>
        <div className="notes-toolbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
            <button
              type="button"
              id="btn-back-to-courses"
              className="btn-secondary btn-sm"
              style={{ flexShrink: 0 }}
              onClick={onBackToCourses}
            >
              <ArrowLeft size={12} weight="bold" />
              <span>Courses</span>
            </button>
            <span className="section-label tabular" style={{ margin: 0, whiteSpace: 'nowrap' }}>
              {course.durationLabel} · {chapters.length} ch
            </span>
          </div>
          <button
            type="button"
            className={`buzz-toggle ${cs.buzzMode ? 'active' : ''}`}
            aria-pressed={cs.buzzMode}
            onClick={() => onUpdateCourseState((prev) => ({ ...prev, buzzMode: !prev.buzzMode }))}
          >
            <Sparkle size={12} weight={cs.buzzMode ? 'fill' : 'bold'} />
            <span>Buzzwords</span>
          </button>
        </div>

        {chapters.map((ch) => (
          <article
            key={ch.id}
            ref={(el) => {
              noteRefs.current[ch.id] = el;
            }}
            className={`note-section anim-stagger ${cs.activeChapterId === ch.id ? 'active-chapter' : ''}`}
          >
            <div className="note-section-head">
              <h3 className="note-section-title">{ch.title}</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
                <button
                  type="button"
                  className="note-ts-btn"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 3, background: 'var(--surface-subtle)', color: 'var(--ink-secondary)' }}
                  aria-label={`Save ${ch.title} to Library`}
                  onClick={() => onSaveChapterNote?.(ch, course)}
                >
                  <BookmarkSimple size={11} weight="bold" />
                  <span>Save</span>
                </button>
                <button
                  type="button"
                  className="note-ts-btn"
                  onClick={() => jumpToChapter(ch, true)}
                >
                  {ch.label}
                </button>
              </div>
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
      {ic && (
        <div className="card" style={{ marginTop: 10 }}>
          <div className="section-label" style={{ marginTop: 0, color: 'var(--accent)' }}>
            15-Second Recall Check
          </div>
          <p style={{ fontSize: 12.5, fontWeight: 700, lineHeight: 1.44, margin: '0 0 9px' }}>
            {ic.prompt}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {ic.options.map((opt, idx) => {
              const done = cs.inlineCheckPicked !== null;
              const picked = cs.inlineCheckPicked === idx;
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
                  onClick={() => onUpdateCourseState((prev) => ({ ...prev, inlineCheckPicked: idx }))}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {cs.inlineCheckPicked !== null && (
            <p style={{ fontSize: 12, lineHeight: 1.45, color: 'var(--ink-secondary)', margin: '9px 0 0' }}>
              {ic.feedback}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
