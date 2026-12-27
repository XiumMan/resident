import { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookmarkSimple,
  Check,
  Eye,
  Flask,
  Highlighter,
  MagnifyingGlassPlus,
  PaperPlaneTilt,
  Play,
  Plus,
  TextAa,
  TextStrikethrough,
  ThumbsUp,
} from '@phosphor-icons/react';
import { EcgSvg } from '../components/EcgSvg.jsx';
import { AVATARS } from '../data/media.js';

function formatMMSS(sec) {
  const clamped = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(clamped / 60)).padStart(2, '0')}:${String(clamped % 60).padStart(2, '0')}`;
}

export function PracticeView({
  exam,
  es,
  theme,
  doctorName,
  doctorAvatar,
  onUpdateExamState,
  onBackToHub,
  onOpenLabs,
  onOpenReader,
  onOpenMedia,
  onOpenPeekStem,
  onOpenConcept,
  onSavePearl,
  onGoMastery,
  showToast,
}) {
  const [commentText, setCommentText] = useState('');
  const touchStartX = useRef(null);
  const remedyRef = useRef(null);

  const q = exam.questions[es.currentQIndex] || exam.questions[0];
  const isSubmitted = !!es.submitted[q.id];
  const pickedId = es.selected[q.id];
  const pickedOpt = q.options.find((o) => o.id === pickedId);
  const correctOpt = q.options.find((o) => o.isCorrect);
  const isCorrect = !!pickedOpt?.isCorrect;
  const isFlagged = !!es.flagged[q.id];
  const conf = es.confidence[q.id] || '50-50';
  const isSaved = !!es.savedPearls[q.id];
  const hlSet = es.highlights[q.id] || new Set(q.defaultHighlights || []);
  const struckSet = es.struck[q.id] || new Set();
  const activeChip = q.qaChips.find((c) => c.id === es.activeQaChip[q.id]);
  const allComments = [...q.comments, ...(es.extraComments[q.id] || [])];

  const toggleHighlightClause = (idx) => {
    if (!es.highlightMode) return;
    onUpdateExamState((prev) => {
      const next = new Set(prev.highlights[q.id] || q.defaultHighlights || []);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return { ...prev, highlights: { ...prev.highlights, [q.id]: next } };
    });
  };

  const pickOption = (optId) => {
    if (isSubmitted) return;
    onUpdateExamState((prev) => {
      const nextStruck = new Set(prev.struck[q.id] || []);
      nextStruck.delete(optId);
      return {
        ...prev,
        struck: { ...prev.struck, [q.id]: nextStruck },
        selected: { ...prev.selected, [q.id]: optId },
      };
    });
  };

  const toggleStrike = (optId) => {
    if (isSubmitted) return;
    onUpdateExamState((prev) => {
      const nextStruck = new Set(prev.struck[q.id] || []);
      const nextSel = { ...prev.selected };
      if (nextStruck.has(optId)) {
        nextStruck.delete(optId);
      } else {
        nextStruck.add(optId);
        if (nextSel[q.id] === optId) delete nextSel[q.id];
      }
      return { ...prev, struck: { ...prev.struck, [q.id]: nextStruck }, selected: nextSel };
    });
  };

  const handleSubmit = () => {
    if (!pickedId) return;
    onUpdateExamState((prev) => ({
      ...prev,
      submitted: { ...prev.submitted, [q.id]: true },
    }));
    setTimeout(() => {
      remedyRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const goIndex = (nextIdx) => {
    onUpdateExamState((prev) => ({ ...prev, currentQIndex: nextIdx, qElapsedSec: 0 }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePostComment = (e) => {
    e.preventDefault();
    const text = commentText.trim();
    if (!text) return;
    onUpdateExamState((prev) => ({
      ...prev,
      extraComments: {
        ...prev.extraComments,
        [q.id]: [
          ...(prev.extraComments[q.id] || []),
          {
            id: `user-${Date.now()}`,
            author: doctorName,
            avatar: doctorAvatar,
            badge: exam.shortName,
            time: 'just now',
            text,
            votes: 1,
          },
        ],
      },
    }));
    setCommentText('');
    showToast('Clinical note added');
  };

  return (
    <section aria-label="Practice question bank">
      {/* Sticky Frosted Sub-Toolbar with Back to Menu */}
      <div className="q-topbar">
        <div className="q-meta">
          <button
            type="button"
            id="btn-practice-menu"
            className="btn-icon"
            style={{ padding: '0 7px', minWidth: 'auto', height: 26, fontSize: 11.5 }}
            onClick={onBackToHub}
            aria-label="Back to the Lab"
          >
            <ArrowLeft size={13} weight="bold" />
            <span>the Lab</span>
          </button>
          <span className="tabular">Q {es.currentQIndex + 1}/{exam.questions.length}</span>
          <span className="q-timer" id="practice-timer">{formatMMSS(es.qElapsedSec)}</span>
        </div>
        <div className="q-actions">
          <button type="button" className="btn-icon" id="btn-open-labs" onClick={onOpenLabs} aria-label="Reference lab values">
            <Flask size={14} weight="bold" />
            <span>Lab Values</span>
          </button>
          <button type="button" className="btn-icon" id="btn-reader-prefs" onClick={onOpenReader} aria-label="Text size and theme">
            <TextAa size={15} weight="bold" />
          </button>
          <button
            type="button"
            className={`btn-icon ${isFlagged ? 'flagged' : ''}`}
            id="btn-flag-q"
            aria-label="Bookmark question"
            aria-pressed={isFlagged}
            onClick={() => {
              onUpdateExamState((prev) => ({
                ...prev,
                flagged: { ...prev.flagged, [q.id]: !prev.flagged[q.id] },
              }));
              showToast(isFlagged ? 'Removed bookmark' : 'Bookmarked for review');
            }}
          >
            <BookmarkSimple size={15} weight={isFlagged ? 'fill' : 'bold'} />
          </button>
        </div>
      </div>

      {/* Tags & Highlight Toggle */}
      <div className="q-context-row">
        <div className="q-tags">
          {q.tags.map((tag) => (
            <span key={tag} className="chip">{tag}</span>
          ))}
        </div>
        <button
          type="button"
          className={`highlight-toggle ${es.highlightMode ? 'active' : ''}`}
          aria-pressed={es.highlightMode}
          onClick={() => {
            onUpdateExamState((prev) => ({ ...prev, highlightMode: !prev.highlightMode }));
            showToast(es.highlightMode ? 'Highlight mode off' : 'Tap any phrase in stem to highlight');
          }}
        >
          <Highlighter size={12} weight="bold" />
          <span>{es.highlightMode ? 'Highlighting' : 'Highlight'}</span>
        </button>
      </div>

      {/* Vitals Squircle Strip */}
      <div className="vitals-grid">
        {q.vitals.map((v) => (
          <div key={v.label} className="vital-cell">
            <div className="vital-label">{v.label}</div>
            <div className={`vital-val ${v.abnormal ? 'abnormal' : ''}`}>{v.value}</div>
          </div>
        ))}
      </div>

      {/* Clinical Vignette */}
      <p className={`q-stem ${es.highlightMode ? 'highlight-mode' : ''}`}>
        {q.stemClauses.map((clause, idx) => (
          <span
            key={idx}
            className={`stem-clause ${hlSet.has(idx) ? 'highlighted' : ''}`}
            onClick={() => toggleHighlightClause(idx)}
          >
            {clause}
          </span>
        ))}
      </p>

      {/* Expandable ECG / CXR Media */}
      {q.media && (
        <div className="media-card">
          <button
            type="button"
            className="media-preview-btn"
            id="btn-expand-media"
            onClick={() => onOpenMedia(q.media)}
            aria-label={`Expand ${q.media.title}`}
          >
            {q.media.type === 'ecg' ? (
              <div className="ecg-preview-wrap">
                <EcgSvg theme={theme} withFindings={false} />
              </div>
            ) : (
              <img src={q.media.src} alt={q.media.title} />
            )}
            <div className="media-caption-bar">
              <span>{q.media.title}</span>
              <span className="media-expand-tag">
                <MagnifyingGlassPlus size={13} weight="bold" />
                <span>Inspect</span>
              </span>
            </div>
          </button>
        </div>
      )}

      <p className="q-leadin">{q.leadIn}</p>

      {!isSubmitted && (
        <div className="swipe-hint">
          <span>Tap to select · Confirm below</span>
          <span>Swipe left or strike to eliminate</span>
        </div>
      )}

      {/* Squircle Options */}
      <div className="options-list">
        {q.options.map((opt) => {
          const isPicked = pickedId === opt.id;
          const isStruck = struckSet.has(opt.id);
          let cls = 'option-row';
          if (isSubmitted) {
            if (opt.isCorrect) cls += ' correct';
            else if (isPicked) cls += ' wrong';
          } else {
            if (isPicked) cls += ' selected';
            if (isStruck) cls += ' struck';
          }

          return (
            <div
              key={opt.id}
              className={cls}
              onTouchStart={(e) => {
                if (!isSubmitted) touchStartX.current = e.touches[0].clientX;
              }}
              onTouchEnd={(e) => {
                if (isSubmitted || touchStartX.current === null) return;
                const dx = e.changedTouches[0].clientX - touchStartX.current;
                touchStartX.current = null;
                if (dx < -45) {
                  toggleStrike(opt.id);
                  showToast(isStruck ? `Restored ${opt.id}` : `Struck out ${opt.id}`);
                }
              }}
            >
              <button
                type="button"
                className="option-main"
                disabled={isSubmitted}
                aria-pressed={isPicked}
                onClick={() => pickOption(opt.id)}
              >
                <span className="option-letter">{opt.id}</span>
                <span className="option-content">
                  <span className="option-text">{opt.text}</span>
                  {isSubmitted && (
                    <span className="peer-bar-wrap">
                      <span className="peer-bar">
                        <span className="peer-bar-fill" style={{ width: `${opt.peerPct}%` }} />
                      </span>
                      <span className="peer-pct">{opt.peerPct}%</span>
                    </span>
                  )}
                </span>
              </button>
              {!isSubmitted && (
                <button
                  type="button"
                  className={`strike-btn ${isStruck ? 'active' : ''}`}
                  aria-label={`Strike out option ${opt.id}`}
                  onClick={() => toggleStrike(opt.id)}
                >
                  <TextStrikethrough size={14} weight="bold" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {!isSubmitted && (
        <div className="confidence-strip">
          <span className="confidence-label">Confidence</span>
          <div className="confidence-pills">
            {[
              { id: 'guess', label: 'Guess' },
              { id: '50-50', label: '50-50' },
              { id: 'sure', label: 'Sure' },
            ].map((level) => (
              <button
                key={level.id}
                type="button"
                className={`conf-pill ${conf === level.id ? 'active' : ''}`}
                onClick={() =>
                  onUpdateExamState((prev) => ({
                    ...prev,
                    confidence: { ...prev.confidence, [q.id]: level.id },
                  }))
                }
              >
                {level.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="inline-action-row">
        <button
          type="button"
          className="btn-secondary"
          disabled={es.currentQIndex === 0}
          aria-label="Previous case"
          onClick={() => goIndex(es.currentQIndex - 1)}
        >
          <ArrowLeft size={14} weight="bold" />
        </button>

        {isSubmitted ? (
          <>
            <button type="button" className="btn-secondary" onClick={() => onOpenPeekStem(q)}>
              <Eye size={13} weight="bold" />
              <span>Peek Stem</span>
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                if (es.currentQIndex < exam.questions.length - 1) goIndex(es.currentQIndex + 1);
                else onGoMastery();
              }}
            >
              <span>{es.currentQIndex < exam.questions.length - 1 ? 'Next Case' : 'View Mastery'}</span>
              <ArrowRight size={13} weight="bold" />
            </button>
          </>
        ) : (
          <button
            type="button"
            className="btn-primary"
            id="btn-submit-answer"
            disabled={!pickedId}
            onClick={handleSubmit}
          >
            Submit Answer
          </button>
        )}
      </div>

      {/* Layered Progressive Remediation */}
      {isSubmitted && (
        <section className="remediation-stack" ref={remedyRef} aria-label="Clinical explanation">
          <div className={`obj-banner ${isCorrect ? 'is-correct' : 'is-wrong'}`}>
            <div className="obj-status">
              <span>{isCorrect ? 'Correct Answer' : `Incorrect · You picked ${pickedId}`}</span>
              {!isCorrect && conf === 'sure' && <span className="chip chip-danger">Blind Spot</span>}
            </div>
            <p className="obj-text">{q.objective}</p>
          </div>

          <div>
            {!isCorrect && pickedOpt && (
              <div className="contrast-item picked">
                <div className="contrast-tag">Why Not Choice {pickedOpt.id}?</div>
                <p className="contrast-body">{pickedOpt.contrast}</p>
              </div>
            )}
            <div className="contrast-item right">
              <div className="contrast-tag">Why Choice {correctOpt.id} Wins</div>
              <p className="contrast-body">{correctOpt.contrast}</p>
            </div>
          </div>

          <div className="remedy-actions">
            <button type="button" className="btn-primary btn-sm" onClick={() => onOpenConcept(q)}>
              <Play size={12} weight="fill" />
              <span>Note &amp; {q.linkedChapter.timestampLabel}</span>
            </button>
            <button type="button" className="btn-secondary btn-sm" onClick={() => onSavePearl(q)}>
              {isSaved ? <Check size={12} weight="bold" /> : <Plus size={12} weight="bold" />}
              <span>{isSaved ? 'Saved to Library' : 'Save to Library'}</span>
            </button>
          </div>

          <div className="card">
            <div className="section-label" style={{ marginTop: 0 }}>Ask About This Case</div>
            <div className="chip-row">
              {q.qaChips.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  className={`qa-chip ${activeChip?.id === chip.id ? 'active' : ''}`}
                  onClick={() =>
                    onUpdateExamState((prev) => ({
                      ...prev,
                      activeQaChip: {
                        ...prev.activeQaChip,
                        [q.id]: prev.activeQaChip[q.id] === chip.id ? null : chip.id,
                      },
                    }))
                  }
                >
                  {chip.label}
                </button>
              ))}
            </div>
            {activeChip && <div className="qa-reply">{activeChip.reply}</div>}
          </div>

          <div className="card">
            <div className="section-label" style={{ marginTop: 0 }}>
              Peer Thread ({allComments.length})
            </div>
            {allComments.map((c) => {
              const voted = !!es.votedComments[c.id];
              const avSrc = AVATARS[c.avatar || 'dr2'] || AVATARS.dr2;
              return (
                <div key={c.id} className="comment-item">
                  <div className="comment-head">
                    <div className="comment-author">
                      <span className="comment-avatar">
                        <img className="avatar-img" src={avSrc} alt={c.author} />
                      </span>
                      <span>{c.author}</span>
                      <span className="chip chip-accent" style={{ height: 19, fontSize: 9.5 }}>{c.badge}</span>
                    </div>
                    <button
                      type="button"
                      className={`upvote-btn ${voted ? 'voted' : ''}`}
                      onClick={() =>
                        onUpdateExamState((prev) => ({
                          ...prev,
                          votedComments: { ...prev.votedComments, [c.id]: !prev.votedComments[c.id] },
                        }))
                      }
                    >
                      <ThumbsUp size={11} weight={voted ? 'fill' : 'regular'} />
                      <span>{c.votes + (voted ? 1 : 0)}</span>
                    </button>
                  </div>
                  <p className="comment-body">{c.text}</p>
                </div>
              );
            })}
            <form className="comment-form" onSubmit={handlePostComment}>
              <input
                type="text"
                className="comment-input"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Share a pearl or mnemonic..."
                aria-label="Add clinical note"
              />
              <button type="submit" className="btn-secondary btn-sm" aria-label="Post note">
                <PaperPlaneTilt size={13} weight="bold" />
              </button>
            </form>
          </div>
        </section>
      )}
    </section>
  );
}
