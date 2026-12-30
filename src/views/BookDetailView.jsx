import {
  ArrowLeft,
  BookOpenText,
  CheckCircle,
  ThumbsUp,
} from '@phosphor-icons/react';
import { EXAM_LABELS, LIBRARY_BOOKS } from '../data/libraryData.js';
import { BOOK_COVERS, AVATARS } from '../data/media.js';

const EXAM_KEYS = ['fcps1', 'mrcp1', 'step2ck', 'plab1'];

export function BookDetailView({
  book,
  activeExamId,
  isOwned,
  isVoted,
  onBack,
  onToggleVote,
  onBuyBook,
  onOpenReaderChapter,
  onSelectRelatedBook,
}) {
  const related = LIBRARY_BOOKS.filter(
    (b) => b.id !== book.id && (b.specialty === book.specialty || b.examTag === book.examTag)
  ).slice(0, 3);
  const fallbackRelated =
    related.length === 3
      ? related
      : [
          ...related,
          ...LIBRARY_BOOKS.filter((b) => b.id !== book.id && !related.some((r) => r.id === b.id)),
        ].slice(0, 3);

  const activeRecBase = book.recByExam[activeExamId] || book.recByExam.fcps1;
  const activeCount = activeRecBase.count + (isVoted ? 1 : 0);
  const activePct = Math.min(99, activeRecBase.pct + (isVoted ? 1 : 0));

  return (
    <section aria-label={`${book.title} full details`}>
      <div className="screen-header-row anim-stagger" style={{ '--d': '0ms', marginBottom: 10 }}>
        <button
          type="button"
          id="btn-back-book-detail"
          className="btn-secondary btn-sm"
          onClick={onBack}
        >
          <ArrowLeft size={13} weight="bold" />
          <span>Back</span>
        </button>
        <span className="chip chip-accent">{book.specialty}</span>
      </div>

      {/* Book Hero Card */}
      <div className="card anim-stagger" style={{ '--d': '30ms', marginBottom: 10 }}>
        <div className="book-detail-hero">
          <div className="book-thumb book-detail-cover">
            <img src={BOOK_COVERS[book.cover]} alt={book.title} />
            <span className={`book-badge ${isOwned ? 'pdf' : 'price'}`}>
              {isOwned ? 'Owned' : book.price}
            </span>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              {book.publisher}
            </div>
            <h1 style={{ margin: '2px 0 3px', fontSize: 18, fontWeight: 700, lineHeight: 1.22, color: 'var(--ink)' }}>
              {book.title}
            </h1>
            <div style={{ fontSize: 12, color: 'var(--ink-secondary)', marginBottom: 5 }}>
              {book.subtitle}
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--ink)' }}>
              {book.author}
            </div>
            <div style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>
              {book.authorRole}
            </div>
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 8 }}>
              <span className="chip">{book.edition}</span>
              <span className="chip tabular">{book.publishedDate}</span>
              <span className="chip tabular">{book.pages}p</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          {isOwned ? (
            <button
              type="button"
              id="btn-detail-read-pdf"
              className="btn-primary"
              style={{ flex: 1 }}
              onClick={() => onOpenReaderChapter(book, 0)}
            >
              <BookOpenText size={14} weight="bold" />
              <span>Read PDF Book</span>
            </button>
          ) : (
            <button
              type="button"
              id={`btn-detail-buy-${book.id}`}
              className="btn-primary"
              style={{ flex: 1 }}
              onClick={() => onBuyBook(book.id)}
            >
              Get PDF Book · {book.price}
            </button>
          )}
        </div>
      </div>

      {/* Exam-Specific Doctor Recommendation Meter */}
      <div className="card anim-stagger" style={{ '--d': '60ms', marginBottom: 10 }}>
        <div className="card-head-row" style={{ marginBottom: 6 }}>
          <h2 className="card-head-title">Doctor Recommendation Meter</h2>
          <span className="chip chip-correct tabular">{activePct}% · {EXAM_LABELS[activeExamId]}</span>
        </div>
        <p style={{ margin: '0 0 10px', fontSize: 11.5, color: 'var(--ink-muted)' }}>
          Exam-specific endorsement ratings from verified doctors who sat each exam.
        </p>

        <div className="rec-matrix">
          {EXAM_KEYS.map((key) => {
            const base = book.recByExam[key];
            const isCurrent = key === activeExamId;
            const pct = isCurrent ? activePct : base.pct;
            const count = isCurrent ? activeCount : base.count;
            return (
              <div key={key} className={`rec-matrix-row ${isCurrent ? 'active' : ''}`}>
                <div className="rec-matrix-head">
                  <span style={{ fontSize: 11.5, fontWeight: isCurrent ? 800 : 700, color: 'var(--ink)' }}>
                    {EXAM_LABELS[key]}
                    {isCurrent && <span style={{ marginLeft: 5, fontSize: 9.5, color: 'var(--accent)' }}>Active</span>}
                  </span>
                  <span className="tabular" style={{ fontSize: 11, fontWeight: 700, color: pct >= 92 ? 'var(--correct)' : 'var(--ink-secondary)' }}>
                    {pct}% · {base.verdict} ({count})
                  </span>
                </div>
                <div className="rec-meter-track">
                  <div
                    className={`rec-meter-fill ${pct >= 92 ? 'high' : pct >= 85 ? 'mid' : 'low'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          id="btn-vote-book-rec"
          className={isVoted ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
          style={{ width: '100%', marginTop: 10 }}
          onClick={onToggleVote}
        >
          <ThumbsUp size={13} weight={isVoted ? 'fill' : 'bold'} />
          <span>
            {isVoted
              ? `Recommended for ${EXAM_LABELS[activeExamId]} (${activeCount})`
              : `Recommend for ${EXAM_LABELS[activeExamId]}`}
          </span>
        </button>
      </div>

      {/* Synopsis & Highlights */}
      <div className="card anim-stagger" style={{ '--d': '85ms', marginBottom: 10 }}>
        <div className="section-label" style={{ marginTop: 0 }}>Overview</div>
        <p style={{ margin: '0 0 10px', fontSize: 12.5, lineHeight: 1.56, color: 'var(--ink-secondary)' }}>
          {book.synopsis}
        </p>
        <div className="section-label">Key Highlights</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {book.highlights.map((h) => (
            <div key={h} style={{ display: 'flex', gap: 7, alignItems: 'flex-start', fontSize: 12, color: 'var(--ink-secondary)', lineHeight: 1.44 }}>
              <CheckCircle size={14} weight="fill" style={{ color: 'var(--correct)', flexShrink: 0, marginTop: 2 }} />
              <span>{h}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Bibliographic Details */}
      <div className="ios-section-title">Publication &amp; File Details</div>
      <div className="ios-group" style={{ marginBottom: 12 }}>
        {[
          ['Publisher', book.publisher],
          ['Published Date', book.publishedDate],
          ['Edition', book.edition],
          ['Length', `${book.pages} pages`],
          ['ISBN-13', book.isbn],
          ['Format', book.fileSize],
        ].map(([label, val]) => (
          <div key={label} className="ios-row" style={{ cursor: 'default' }}>
            <span className="ios-row-body">
              <span className="ios-row-title">{label}</span>
            </span>
            <span className="ios-row-trailing tabular" style={{ color: 'var(--ink-secondary)', fontWeight: 600 }}>
              {val}
            </span>
          </div>
        ))}
      </div>

      {/* Full Table of Contents */}
      <div className="ios-section-title">Table of Contents</div>
      <div className="ios-group" style={{ marginBottom: 12 }}>
        {book.toc.map((row, idx) => (
          <button
            key={row.ch}
            type="button"
            className="ios-row"
            onClick={() => onOpenReaderChapter(book, idx % book.pagesContent.length)}
          >
            <span className="toc-num tabular">{row.ch}</span>
            <span className="ios-row-body">
              <span className="ios-row-title">{row.title}</span>
            </span>
            <span className="ios-row-trailing tabular">p. {row.pages}</span>
          </button>
        ))}
      </div>

      {/* Verified Doctor Endorsements */}
      <div className="section-label">Verified Doctor Reviews</div>
      <div className="card" style={{ marginBottom: 12 }}>
        {book.doctorReviews.map((rev, idx) => (
          <div
            key={rev.doctor}
            style={{
              paddingTop: idx === 0 ? 0 : 10,
              marginTop: idx === 0 ? 0 : 10,
              borderTop: idx === 0 ? 'none' : '1px solid var(--line)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 }}>
              <span className="pod-avatar" style={{ width: 28, height: 28, borderRadius: '50%' }}>
                <img className="avatar-img" src={AVATARS[rev.avatar] || AVATARS.dr2} alt={rev.doctor} />
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink)' }}>{rev.doctor}</div>
                <div style={{ fontSize: 10, color: 'var(--ink-muted)' }}>{rev.role}</div>
              </div>
              <span className="chip chip-accent" style={{ height: 19, fontSize: 9.5 }}>{rev.exam}</span>
            </div>
            <p style={{ margin: 0, fontSize: 12, lineHeight: 1.48, color: 'var(--ink-secondary)' }}>
              &ldquo;{rev.quote}&rdquo;
            </p>
          </div>
        ))}
      </div>

      {/* Related Books (strictly 3 in a row) */}
      <div className="section-label">Related Medical Books</div>
      <div className="books-grid-3">
        {fallbackRelated.map((rel) => (
          <button
            key={rel.id}
            type="button"
            className="book-card"
            onClick={() => onSelectRelatedBook(rel)}
          >
            <div className="book-thumb">
              <img src={BOOK_COVERS[rel.cover]} alt={rel.title} />
              <span className={`book-badge ${rel.owned ? 'pdf' : 'price'}`}>
                {rel.owned ? 'PDF' : rel.price}
              </span>
            </div>
            <span className="book-title">{rel.title}</span>
            <span className="book-author">{rel.author}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
