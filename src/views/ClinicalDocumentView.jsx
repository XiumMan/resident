import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookmarkSimple,
  CaretRight,
  NotePencil,
  PencilSimple,
  Plus,
  PushPin,
  Trash,
  WarningCircle,
  Lightbulb,
  ShieldCheck,
} from '@phosphor-icons/react';
import {
  LIBRARY_ARTICLES,
  LIBRARY_TOPICS,
  buildStructuredNoteFromPlain,
  parseEditableTextToSections,
  sectionsToEditableText,
} from '../data/libraryData.js';
import { AVATARS } from '../data/media.js';

const DEFAULT_NOTE_TEMPLATE = `## 1. Clinical Presentation & Bedside Anchors
Summarize the presenting triad, vital sign cues, and essential exam clues.

## 2. Mechanism & Diagnostic Workup
• Key Mechanism: Explain the core pathophysiology linking findings together.
• First Investigation: State the immediate diagnostic test and key threshold.

## 3. Management & Exam Traps
> Fatal Board Trap: Record the classic contraindicated drug or delay to avoid on exams.`;

export function ClinicalDocumentView({
  mode, // 'read' | 'edit' | 'new'
  kind, // 'note' | 'article' | 'guideline'
  doc,
  notes,
  onBack,
  onEditNote,
  onCancelEdit,
  onSaveFullNote,
  onTogglePinNote,
  onDeleteNote,
  onSaveCopyToNotes,
  onOpenRelated,
  showToast,
}) {
  const isEditor = mode === 'edit' || mode === 'new';

  const [title, setTitle] = useState(() => (mode === 'new' ? '' : doc?.title || ''));
  const [subtitle, setSubtitle] = useState(() => (mode === 'new' ? '' : doc?.subtitle || ''));
  const [topic, setTopic] = useState(() => (doc?.topic || 'Cardiology'));
  const [tag, setTag] = useState(() => (doc?.tag || 'Personal Note'));
  const [editorBody, setEditorBody] = useState(() => {
    if (mode === 'new') return DEFAULT_NOTE_TEMPLATE;
    if (doc?.sections?.length) return sectionsToEditableText(doc.sections);
    return doc?.body || '';
  });

  const sections = useMemo(() => {
    if (!doc) return [];
    if (Array.isArray(doc.sections) && doc.sections.length > 0) return doc.sections;
    return buildStructuredNoteFromPlain(doc.title, doc.body, doc.source || 'Library');
  }, [doc]);

  const relatedReads = useMemo(() => {
    if (!doc) return [];
    const pool = [
      ...LIBRARY_ARTICLES.filter((a) => a.id !== doc.id && a.topic === doc.topic).map((a) => ({
        kind: 'article',
        id: a.id,
        title: a.title,
        meta: `${a.journal} · ${a.readTime}`,
      })),
      ...(notes || [])
        .filter((n) => n.id !== doc.id && n.topic === doc.topic)
        .map((n) => ({
          kind: 'note',
          id: n.id,
          title: n.title,
          meta: `Note · ${n.updatedAt || 'Saved'}`,
        })),
    ];
    return pool.slice(0, 3);
  }, [doc, notes]);

  const scrollToSection = (secId) => {
    document.getElementById(secId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (isEditor) {
    return (
      <section className="doc-full-page anim-stagger" style={{ '--d': '0ms' }} aria-label="Full-page note editor">
        <div className="doc-topbar">
          <button
            type="button"
            id="btn-cancel-full-note"
            className="btn-secondary btn-sm"
            onClick={onCancelEdit}
          >
            <ArrowLeft size={13} weight="bold" />
            <span>Cancel</span>
          </button>
          <div style={{ display: 'flex', gap: 6 }}>
            {mode === 'edit' && doc?.id && (
              <button
                type="button"
                className="btn-secondary btn-sm"
                style={{ color: 'var(--danger)' }}
                aria-label="Delete note"
                onClick={() => {
                  onDeleteNote(doc.id);
                  showToast('Note deleted');
                  onBack();
                }}
              >
                <Trash size={13} weight="bold" />
              </button>
            )}
            <button
              type="button"
              id="btn-save-full-note"
              className="btn-primary btn-sm"
              disabled={!title.trim()}
              onClick={() => {
                const parsedSections = parseEditableTextToSections(editorBody);
                onSaveFullNote({
                  id: mode === 'edit' ? doc?.id : undefined,
                  title: title.trim(),
                  subtitle: subtitle.trim() || `${topic} clinical reference note`,
                  topic,
                  tag: tag.trim() || `${topic} · Note`,
                  source: doc?.source || 'Library · Full Note',
                  body: editorBody.replace(/^##\s+/gm, '').trim(),
                  sections: parsedSections,
                });
                showToast(mode === 'edit' ? 'Full note updated' : 'Full note saved to Library');
              }}
            >
              <span>Save Full Note</span>
            </button>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="section-label" style={{ margin: 0 }}>
            {mode === 'new' ? 'Compose Full Clinical Note' : 'Edit Full Clinical Note'}
          </div>
          <input
            type="text"
            id="input-full-note-title"
            className="field-input"
            placeholder="Full note title (e.g. Hyperkalemia Emergency Sequence)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <input
            type="text"
            className="field-input"
            placeholder="Subtitle (short clinical summary)"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
          />
          <div className="doc-editor-meta-row">
            <select
              className="field-input"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              aria-label="Note topic"
            >
              {LIBRARY_TOPICS.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            <input
              type="text"
              className="field-input"
              placeholder="Tag (e.g. CVS · High-Yield)"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <span style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>
              Use <code>## Heading</code> for sections, <code>• Label: text</code> for bullets, <code>&gt; Title: text</code> for callouts.
            </span>
            <button
              type="button"
              className="btn-secondary btn-sm"
              style={{ flexShrink: 0 }}
              onClick={() =>
                setEditorBody((prev) => `${prev.trim()}\n\n## New Section Heading\nWrite detailed clinical explanation here.`)
              }
            >
              <Plus size={11} weight="bold" />
              <span>Section</span>
            </button>
          </div>

          <textarea
            id="input-full-note-body"
            className="doc-editor-textarea"
            value={editorBody}
            onChange={(e) => setEditorBody(e.target.value)}
            placeholder="Write structured multi-section clinical notes..."
          />
        </div>
      </section>
    );
  }

  if (!doc) return null;

  const kindLabel =
    kind === 'guideline' ? 'Guideline Update' : kind === 'article' ? 'Review Article' : 'Clinical Note';
  const metaLine =
    kind === 'guideline'
      ? `${doc.society} · ${doc.year}`
      : kind === 'article'
      ? `${doc.journal} · ${doc.readTime}`
      : `${doc.source || 'Library'} · ${doc.updatedAt || 'Saved'}`;

  return (
    <article className="doc-full-page anim-stagger" id="clinical-doc-page" style={{ '--d': '0ms' }}>
      {/* Top Action Bar */}
      <div className="doc-topbar">
        <button
          type="button"
          id="btn-back-from-doc"
          className="btn-secondary btn-sm"
          onClick={onBack}
        >
          <ArrowLeft size={13} weight="bold" />
          <span>Back</span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          {kind === 'note' ? (
            <>
              <button
                type="button"
                id="btn-pin-full-note"
                className={`btn-icon ${doc.pinned ? 'active' : ''}`}
                aria-label={doc.pinned ? 'Unpin note' : 'Pin note'}
                onClick={() => onTogglePinNote(doc.id)}
              >
                <PushPin size={14} weight={doc.pinned ? 'fill' : 'regular'} />
              </button>
              <button
                type="button"
                id="btn-edit-full-note"
                className="btn-secondary btn-sm"
                onClick={onEditNote}
              >
                <PencilSimple size={13} weight="bold" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                className="btn-icon"
                style={{ color: 'var(--danger)' }}
                aria-label="Delete note"
                onClick={() => {
                  onDeleteNote(doc.id);
                  showToast('Note deleted');
                  onBack();
                }}
              >
                <Trash size={14} weight="bold" />
              </button>
            </>
          ) : (
            <button
              type="button"
              id="btn-save-doc-to-notes"
              className="btn-primary btn-sm"
              onClick={() => {
                onSaveCopyToNotes(doc, kind, sections);
                showToast('Full copy saved to Library → Notes');
              }}
            >
              <BookmarkSimple size={13} weight="bold" />
              <span>Save Copy to My Notes</span>
            </button>
          )}
        </div>
      </div>

      {/* Editorial Header Card */}
      <header className="card doc-hero-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap', marginBottom: 8 }}>
          <span className={`chip ${kind === 'guideline' ? 'chip-correct' : kind === 'article' ? 'chip-accent' : 'chip-warning'}`}>
            {kindLabel}
          </span>
          <span className="chip">{doc.topic}</span>
          {(doc.examTags || []).slice(0, 3).map((et) => (
            <span key={et} className="chip">{et}</span>
          ))}
        </div>

        <h1 className="doc-title">{doc.title}</h1>
        {doc.subtitle && <p className="doc-subtitle">{doc.subtitle}</p>}

        <div className="doc-author-strip">
          <span className="pod-avatar" style={{ width: 32, height: 32, borderRadius: '50%' }}>
            <img
              className="avatar-img"
              src={AVATARS[doc.authorAvatar || 'dr1'] || AVATARS.dr1}
              alt={doc.author || 'Author'}
            />
          </span>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink)' }}>
              {doc.author || 'Dr. Ahmed'}
            </div>
            <div style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>
              {doc.authorRole ? `${doc.authorRole} · ` : ''}{metaLine}
            </div>
          </div>
        </div>
      </header>

      {/* Executive Summary Banner for Guideline Updates */}
      {kind === 'guideline' && doc.whatChanged && (
        <div className="guideline-diff-grid" style={{ marginBottom: 11 }}>
          <div className="guideline-diff good">
            <span>Updated Rule ({doc.year})</span>
            <p>{doc.whatChanged}</p>
          </div>
          <div className="guideline-diff bad">
            <span>Old Exam Trap</span>
            <p>{doc.oldTrap}</p>
          </div>
        </div>
      )}

      {/* On-This-Page Section Jump Strip */}
      <div className="lab-pills doc-jump-strip" aria-label="Jump to section">
        {sections.map((sec, idx) => (
          <button
            key={sec.id || idx}
            type="button"
            className="qa-chip"
            onClick={() => scrollToSection(sec.id || `doc-sec-${idx}`)}
          >
            {sec.heading}
          </button>
        ))}
      </div>

      {/* Multi-Section Clinical Body */}
      <div className="doc-sections-stack">
        {sections.map((sec, idx) => (
          <section
            key={sec.id || idx}
            id={sec.id || `doc-sec-${idx}`}
            className="card doc-section-card"
          >
            <h2 className="doc-section-heading">{sec.heading}</h2>

            {(sec.paragraphs || []).map((para, pIdx) => (
              <p key={pIdx} className="doc-prose">{para}</p>
            ))}

            {sec.table && sec.table.headers?.length > 0 && (
              <div className="clinical-table-wrap">
                <table className="clinical-table">
                  <thead>
                    <tr>
                      {sec.table.headers.map((h) => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {sec.table.rows.map((row, rIdx) => (
                      <tr key={rIdx}>
                        {row.map((cell, cIdx) => (
                          <td key={cIdx}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {sec.bullets && sec.bullets.length > 0 && (
              <ul className="doc-bullet-list">
                {sec.bullets.map((b, bIdx) => (
                  <li key={bIdx}>
                    <strong>{b.label}:</strong> {b.text}
                  </li>
                ))}
              </ul>
            )}

            {sec.callout && (
              <div className={`clinical-callout ${sec.callout.tone || 'rule'}`}>
                <div className="clinical-callout-head">
                  {sec.callout.tone === 'danger' ? (
                    <WarningCircle size={14} weight="fill" />
                  ) : sec.callout.tone === 'tip' ? (
                    <Lightbulb size={14} weight="fill" />
                  ) : (
                    <ShieldCheck size={14} weight="fill" />
                  )}
                  <span>{sec.callout.title}</span>
                </div>
                <p>{sec.callout.text}</p>
              </div>
            )}
          </section>
        ))}
      </div>

      {/* Related Clinical Reads */}
      {relatedReads.length > 0 && (
        <div style={{ marginTop: 14 }}>
          <div className="section-label" style={{ marginTop: 0 }}>Related in {doc.topic}</div>
          <div className="compact-list-group">
            {relatedReads.map((rel) => (
              <button
                key={`${rel.kind}-${rel.id}`}
                type="button"
                className="compact-list-row"
                onClick={() => onOpenRelated(rel.kind, rel.id)}
              >
                <span className={`compact-kind-icon ${rel.kind}`}>
                  <NotePencil size={13} weight="fill" />
                </span>
                <div className="compact-row-main">
                  <div className="compact-row-title">{rel.title}</div>
                  <div className="compact-row-meta">{rel.meta}</div>
                </div>
                <CaretRight size={13} weight="bold" style={{ color: 'var(--ink-muted)', flexShrink: 0 }} />
              </button>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
