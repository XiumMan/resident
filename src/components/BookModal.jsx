import { ArrowRight, BookmarkSimple } from '@phosphor-icons/react';
import { BottomSheet } from './BottomSheet.jsx';
import { EXAM_LABELS } from '../data/libraryData.js';
import { AVATARS, BOOK_COVERS } from '../data/media.js';

const EXAM_KEYS = ['fcps1', 'mrcp1', 'step2ck', 'plab1'];

export function BookModal({
  book,
  activeExamId,
  modalTab,
  modalRecExam,
  readerPage,
  isOwned,
  bookVotes,
  onChangeModalTab,
  onChangeRecExam,
  onChangePage,
  onBuyBook,
  onSaveNote,
  onOpenFullPage,
  onClose,
  showToast,
}) {
  const recBase = book.recByExam[modalRecExam] || book.recByExam.fcps1;
  const isVoted = Boolean(bookVotes[`${book.id}:${modalRecExam}`]);
  const recPct = Math.min(99, recBase.pct + (isVoted ? 1 : 0));
  const recCount = recBase.count + (isVoted ? 1 : 0);
  const page = book.pagesContent[readerPage] || book.pagesContent[0];

  return (
    <BottomSheet
      title={isOwned ? 'Book Details & Reader' : 'Medical Store Details'}
      onClose={onClose}
    >
      <div style={{ display: 'flex', gap: 11, marginBottom: 10 }}>
        <div className="book-thumb" style={{ width: 76, flexShrink: 0, marginBottom: 0 }}>
          <img src={BOOK_COVERS[book.cover]} alt={book.title} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 9.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--accent)' }}>
            {book.publisher}
          </div>
          <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ink)', lineHeight: 1.24, marginTop: 1 }}>
            {book.title}
          </div>
          <div style={{ fontSize: 11, color: 'var(--ink-secondary)', marginTop: 2 }}>
            {book.author}
          </div>
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 6 }}>
            <span className="chip">{book.edition}</span>
            <span className="chip tabular">{book.publishedDate}</span>
            <span className="chip tabular">{book.pages}p</span>
          </div>
        </div>
      </div>

      {/* Exam-Specific Doctor Recommendation Meter */}
      <div className="rec-meter-box" id="book-modal-rec-meter">
        <div className="rec-meter-top">
          <div className="rec-avatars">
            <img src={AVATARS.dr1} alt="Reviewer 1" />
            <img src={AVATARS.dr2} alt="Reviewer 2" />
            <img src={AVATARS.dr3} alt="Reviewer 3" />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--ink)' }}>
              {recPct}% recommend for {EXAM_LABELS[modalRecExam]}
            </div>
            <div style={{ fontSize: 10, color: 'var(--ink-muted)' }} className="tabular">
              {recCount} doctors · {recBase.verdict}
            </div>
          </div>
          <span className={`chip ${recPct >= 92 ? 'chip-correct' : recPct >= 85 ? 'chip-accent' : 'chip-warning'}`}>
            {recBase.verdict}
          </span>
        </div>

        <div className="rec-meter-track" style={{ margin: '7px 0 8px' }}>
          <div
            className={`rec-meter-fill ${recPct >= 92 ? 'high' : recPct >= 85 ? 'mid' : 'low'}`}
            style={{ width: `${recPct}%` }}
          />
        </div>

        <div className="rec-exam-pills">
          {EXAM_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              id={`rec-exam-pill-${key}`}
              className={`rec-exam-pill ${modalRecExam === key ? 'active' : ''}`}
              onClick={() => onChangeRecExam(key)}
            >
              {EXAM_LABELS[key]}{key === activeExamId ? ' ★' : ''}
            </button>
          ))}
        </div>
      </div>

      {/* 3-Column Sub-Tabs */}
      <div className="seg-switch seg-switch-3" style={{ marginBottom: 10 }}>
        <button
          type="button"
          className={`seg-btn ${modalTab === 'details' ? 'active' : ''}`}
          onClick={() => onChangeModalTab('details')}
        >
          Details
        </button>
        <button
          type="button"
          className={`seg-btn ${modalTab === 'contents' ? 'active' : ''}`}
          onClick={() => onChangeModalTab('contents')}
        >
          Contents
        </button>
        <button
          type="button"
          className={`seg-btn ${modalTab === 'sample' ? 'active' : ''}`}
          onClick={() => onChangeModalTab('sample')}
        >
          {isOwned ? 'Reader' : 'Sample'}
        </button>
      </div>

      {modalTab === 'details' && (
        <div>
          <p style={{ fontSize: 12.5, lineHeight: 1.5, color: 'var(--ink-secondary)', margin: '0 0 8px' }}>
            {book.synopsis}
          </p>
          <div className="meta-pair-grid">
            <div><span>Publisher</span><strong>{book.publisher}</strong></div>
            <div><span>Published</span><strong className="tabular">{book.publishedDate}</strong></div>
            <div><span>Edition</span><strong>{book.edition}</strong></div>
            <div><span>ISBN-13</span><strong className="tabular">{book.isbn}</strong></div>
          </div>
        </div>
      )}

      {modalTab === 'contents' && (
        <div className="card-subtle" style={{ marginBottom: 8 }}>
          {book.toc.map((row) => (
            <div key={row.ch} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 11.5, padding: '4px 0', borderBottom: '1px solid var(--line)' }}>
              <span style={{ fontWeight: 600, color: 'var(--ink)' }}>
                <span className="tabular" style={{ color: 'var(--accent)', marginRight: 6 }}>{row.ch}</span>
                {row.title}
              </span>
              <span className="tabular" style={{ color: 'var(--ink-muted)', flexShrink: 0 }}>p.{row.pages}</span>
            </div>
          ))}
        </div>
      )}

      {modalTab === 'sample' && (
        <div>
          <div className="chip-row" style={{ marginBottom: 6 }}>
            {book.pagesContent.map((p, idx) => (
              <button
                key={p.heading}
                type="button"
                className={`qa-chip ${readerPage === idx ? 'active' : ''}`}
                onClick={() => onChangePage(idx)}
              >
                Page {idx + 1}
              </button>
            ))}
          </div>
          <div className="pdf-page-box" style={{ marginTop: 4 }}>
            <h4 className="pdf-page-heading">{page.heading}</h4>
            <div>{page.text}</div>
          </div>
          {isOwned && (
            <button
              type="button"
              className="btn-secondary btn-sm"
              style={{ width: '100%', marginBottom: 8 }}
              onClick={() => {
                onSaveNote({
                  title: `${book.title} — ${page.heading.replace(/^(Chapter \d+|Sample) · /, '')}`,
                  topic: book.specialty === 'Cardiology' ? 'Cardiology' : book.specialty === 'Neurology' ? 'Neurology' : book.specialty === 'Renal & Acid-Base' ? 'Renal & Acid-Base' : 'Respiratory',
                  tag: book.examTag,
                  source: `PDF · Page ${readerPage + 1}`,
                  body: page.text,
                });
                showToast('Saved full excerpt to Library → Notes');
              }}
            >
              <BookmarkSimple size={12} weight="bold" />
              <span>Save Excerpt to Notes</span>
            </button>
          )}
        </div>
      )}

      <button
        type="button"
        id="btn-open-book-detail"
        className="btn-secondary"
        style={{ width: '100%', marginTop: 10, marginBottom: 7 }}
        onClick={onOpenFullPage}
      >
        <span>View Full Book Details Page</span>
        <ArrowRight size={13} weight="bold" />
      </button>

      {isOwned ? (
        <button
          type="button"
          className="btn-primary"
          style={{ width: '100%' }}
          onClick={() => onChangeModalTab('sample')}
        >
          Open PDF Reader
        </button>
      ) : (
        <button
          type="button"
          id={`btn-buy-book-${book.id}`}
          className="btn-primary"
          style={{ width: '100%' }}
          onClick={() => {
            onBuyBook(book.id);
            onChangeModalTab('sample');
            onChangePage(0);
          }}
        >
          Get PDF Book · {book.price}
        </button>
      )}
    </BottomSheet>
  );
}
