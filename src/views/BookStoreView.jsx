import { useMemo, useState } from 'react';
import {
  ArrowRight,
  MagnifyingGlass,
  Storefront,
} from '@phosphor-icons/react';
import { BottomSheet } from '../components/BottomSheet.jsx';
import { BookModal } from '../components/BookModal.jsx';
import { RollNumber } from '../components/RollNumber.jsx';
import { EXAM_LABELS, LIBRARY_BOOKS } from '../data/libraryData.js';
import { BOOK_COVERS } from '../data/media.js';
import { BookDetailView } from './BookDetailView.jsx';

const EXAM_KEYS = ['fcps1', 'mrcp1', 'step2ck', 'plab1'];

export function BookStoreView({
  activeExamId,
  ownedBookIds,
  bookVotes,
  storeRoute = { view: 'home' },
  onSetStoreRoute,
  onToggleBookVote,
  onBuyBook,
  onSaveNote,
  showToast,
}) {
  const [search, setSearch] = useState('');
  const [examFilter, setExamFilter] = useState('all'); // 'all' | 'fcps1' | 'mrcp1' | 'step2ck' | 'plab1'
  const [specialtyFilter, setSpecialtyFilter] = useState('All');
  const [showOwned, setShowOwned] = useState(false);

  const [modalBook, setModalBook] = useState(null);
  const [modalTab, setModalTab] = useState('details');
  const [modalRecExam, setModalRecExam] = useState(activeExamId || 'fcps1');
  const [readerPage, setReaderPage] = useState(0);
  const [showAuthorInfo, setShowAuthorInfo] = useState(false);

  const specialties = useMemo(
    () => ['All', ...new Set(LIBRARY_BOOKS.map((b) => b.specialty))],
    []
  );

  // Spotlight top-rated unowned book for active exam
  const spotlightBook = useMemo(() => {
    const candidates = LIBRARY_BOOKS.filter((b) => !ownedBookIds.includes(b.id));
    const list = candidates.length > 0 ? candidates : LIBRARY_BOOKS;
    return [...list].sort(
      (a, b) => (b.recByExam[activeExamId]?.pct || 0) - (a.recByExam[activeExamId]?.pct || 0)
    )[0];
  }, [ownedBookIds, activeExamId]);

  const spotRec = spotlightBook.recByExam[activeExamId] || spotlightBook.recByExam.fcps1;
  const spotOwned = ownedBookIds.includes(spotlightBook.id);

  const q = search.trim().toLowerCase();
  const filteredBooks = useMemo(
    () =>
      LIBRARY_BOOKS.filter((b) => {
        if (!showOwned && ownedBookIds.includes(b.id)) return false;
        if (examFilter !== 'all' && (b.recByExam[examFilter]?.pct || 0) < 85) return false;
        if (specialtyFilter !== 'All' && b.specialty !== specialtyFilter) return false;
        return (
          !q ||
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q) ||
          b.publisher.toLowerCase().includes(q) ||
          b.specialty.toLowerCase().includes(q)
        );
      }),
    [showOwned, ownedBookIds, examFilter, specialtyFilter, q]
  );

  const openModal = (book, initialTab = 'details', pageIdx = 0) => {
    setModalBook(book);
    setModalTab(initialTab);
    setModalRecExam(activeExamId || 'fcps1');
    setReaderPage(pageIdx);
  };

  const openDetail = (bookId) => {
    onSetStoreRoute?.({ view: 'book-detail', bookId });
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  // Dedicated Book Detail Page inside standalone Resident store
  if (storeRoute?.view === 'book-detail') {
    const detailBook = LIBRARY_BOOKS.find((b) => b.id === storeRoute.bookId) || LIBRARY_BOOKS[0];
    const isOwned = ownedBookIds.includes(detailBook.id);
    const isVoted = Boolean(bookVotes[`${detailBook.id}:${activeExamId}`]);
    return (
      <>
        <BookDetailView
          book={detailBook}
          activeExamId={activeExamId}
          isOwned={isOwned}
          isVoted={isVoted}
          onBack={() => {
            onSetStoreRoute?.({ view: 'home' });
            window.scrollTo({ top: 0, behavior: 'instant' });
          }}
          onToggleVote={() => onToggleBookVote?.(detailBook.id, activeExamId)}
          onBuyBook={onBuyBook}
          onOpenReaderChapter={(b, pageIdx) => openModal(b, 'sample', pageIdx)}
          onSelectRelatedBook={(rel) => openDetail(rel.id)}
        />
        {modalBook && (
          <BookModal
            book={modalBook}
            activeExamId={activeExamId}
            modalTab={modalTab}
            modalRecExam={modalRecExam}
            readerPage={readerPage}
            isOwned={ownedBookIds.includes(modalBook.id)}
            bookVotes={bookVotes}
            onChangeModalTab={setModalTab}
            onChangeRecExam={setModalRecExam}
            onChangePage={setReaderPage}
            onBuyBook={onBuyBook}
            onSaveNote={onSaveNote}
            onOpenFullPage={() => {
              const id = modalBook.id;
              setModalBook(null);
              openDetail(id);
            }}
            onClose={() => setModalBook(null)}
            showToast={showToast}
          />
        )}
      </>
    );
  }

  return (
    <section aria-label="Resident store" id="book-store-page">
      <div className="screen-header-row anim-stagger" style={{ '--d': '0ms' }}>
        <div className="phead" style={{ marginBottom: 0 }}>
          <h1 className="store-heading">
            Resident <span className="store-word-accent">store</span>
          </h1>
          <p>Exam-rated textbooks &amp; fellow-authored PDFs</p>
        </div>
        <span className="chip chip-correct tabular" style={{ flexShrink: 0 }}>
          Owned (<RollNumber value={ownedBookIds.length} />)
        </span>
      </div>

      {/* Spotlight Hero Card */}
      <div className="store-spotlight anim-stagger" style={{ '--d': '45ms', marginTop: 12 }}>
        <div className="book-thumb store-spotlight-cover">
          <img src={BOOK_COVERS[spotlightBook.cover]} alt={spotlightBook.title} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <span className="store-spotlight-eyebrow">
            Top Pick · {EXAM_LABELS[activeExamId]}
          </span>
          <h2 className="store-spotlight-title">{spotlightBook.title}</h2>
          <div className="store-spotlight-meta">
            {spotlightBook.publisher} · {spotlightBook.edition}
          </div>
          <div className="store-spotlight-rec">
            <span className="tabular">
              <RollNumber value={spotRec.pct} suffix="% doctors recommend" />
            </span>
            <div className="store-spotlight-track">
              <div style={{ width: `${spotRec.pct}%` }} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 9 }}>
            <button
              type="button"
              id="btn-spotlight-buy"
              className="btn-hero-white"
              style={{ height: 29, padding: '0 11px', fontSize: 11 }}
              onClick={() => (spotOwned ? openModal(spotlightBook) : onBuyBook(spotlightBook.id))}
            >
              <span>{spotOwned ? 'Read PDF' : `Buy · ${spotlightBook.price}`}</span>
            </button>
            <button
              type="button"
              className="btn-hero-ghost"
              style={{ height: 29, padding: '0 10px', fontSize: 10.5 }}
              onClick={() => openDetail(spotlightBook.id)}
            >
              Full Details →
            </button>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="lab-search-wrap anim-stagger" style={{ '--d': '65ms' }}>
        <MagnifyingGlass size={14} weight="bold" />
        <input
          type="search"
          className="lab-search"
          placeholder="Search titles, authors, publishers, specialties..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search book store"
        />
      </div>

      {/* Exam Filter Pills */}
      <div className="lab-pills" style={{ marginBottom: 6 }}>
        <button
          type="button"
          className={`qa-chip ${examFilter === 'all' ? 'active' : ''}`}
          onClick={() => setExamFilter('all')}
        >
          All Exams
        </button>
        {EXAM_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            className={`qa-chip ${examFilter === key ? 'active' : ''}`}
            onClick={() => setExamFilter(key)}
          >
            Top {EXAM_LABELS[key]}
          </button>
        ))}
        <button
          type="button"
          className={`qa-chip ${showOwned ? 'active' : ''}`}
          onClick={() => setShowOwned((v) => !v)}
        >
          Include Owned
        </button>
      </div>

      {/* Specialty Filter Pills */}
      <div className="lab-pills" style={{ marginBottom: 11 }}>
        {specialties.map((sp) => (
          <button
            key={sp}
            type="button"
            className={`qa-chip ${specialtyFilter === sp ? 'active' : ''}`}
            onClick={() => setSpecialtyFilter(sp)}
          >
            {sp}
          </button>
        ))}
      </div>

      <div className="section-label">
        Catalog · {filteredBooks.length} {filteredBooks.length === 1 ? 'book' : 'books'}
      </div>

      {filteredBooks.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 20 }}>
          <p style={{ margin: 0, fontSize: 12.5, color: 'var(--ink-muted)' }}>
            No books match this filter. Try toggling &ldquo;Include Owned&rdquo; or clearing search.
          </p>
        </div>
      ) : (
        <div className="books-grid-3" id="books-store-grid">
          {filteredBooks.map((book) => {
            const owned = ownedBookIds.includes(book.id);
            const rec = book.recByExam[activeExamId] || book.recByExam.fcps1;
            return (
              <button
                key={book.id}
                type="button"
                className="book-card"
                id={`book-card-${book.id}`}
                onClick={() => openModal(book)}
              >
                <div className="book-thumb">
                  <img src={BOOK_COVERS[book.cover]} alt={book.title} />
                  <span className={`book-badge ${owned ? 'pdf' : 'price'}`}>
                    {owned ? 'PDF' : book.price}
                  </span>
                </div>
                <span className="book-title">{book.title}</span>
                <span className="book-author">{book.author}</span>
                <span className="book-rec-mini tabular">
                  {rec.pct}% {EXAM_LABELS[activeExamId]}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Doctor Author Distributor Card */}
      <div className="author-store-banner" style={{ marginTop: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
          <span className="ios-icon bg-teal" style={{ width: 32, height: 32, borderRadius: 'var(--sq-sm)' }}>
            <Storefront size={16} weight="fill" />
          </span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink)' }}>
              Publish with Resident <span className="store-word-accent">store</span>
            </div>
            <div style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>
              Doctors author &amp; sell PDFs — we distribute directly (85% royalty)
            </div>
          </div>
        </div>
        <button
          type="button"
          className="btn-secondary btn-sm"
          onClick={() => setShowAuthorInfo(true)}
        >
          <span>Details</span>
          <ArrowRight size={11} weight="bold" />
        </button>
      </div>

      {modalBook && (
        <BookModal
          book={modalBook}
          activeExamId={activeExamId}
          modalTab={modalTab}
          modalRecExam={modalRecExam}
          readerPage={readerPage}
          isOwned={ownedBookIds.includes(modalBook.id)}
          bookVotes={bookVotes}
          onChangeModalTab={setModalTab}
          onChangeRecExam={setModalRecExam}
          onChangePage={setReaderPage}
          onBuyBook={onBuyBook}
          onSaveNote={onSaveNote}
          onOpenFullPage={() => {
            const id = modalBook.id;
            setModalBook(null);
            openDetail(id);
          }}
          onClose={() => setModalBook(null)}
          showToast={showToast}
        />
      )}

      {showAuthorInfo && (
        <BottomSheet title="Resident store · Authors" onClose={() => setShowAuthorInfo(false)}>
          <p style={{ fontSize: 13, lineHeight: 1.56, color: 'var(--ink-secondary)', margin: '0 0 10px' }}>
            Verified fellows and residents can publish their own PDF handbooks, ECG atlases, and high-yield guides directly inside <strong>Resident <span className="store-word-accent">store</span></strong>.
          </p>
          <div className="card-subtle" style={{ marginBottom: 12, fontSize: 12, lineHeight: 1.6 }}>
            <div>• <strong>85%</strong> direct author royalty on digital sales</div>
            <div>• Built-in in-app PDF reader &amp; piracy watermarking</div>
            <div>• Instant distribution to FCPS, MRCP, USMLE &amp; PLAB cohorts</div>
          </div>
          <button
            type="button"
            className="btn-primary"
            style={{ width: '100%' }}
            onClick={() => {
              setShowAuthorInfo(false);
              showToast('Author waitlist coming soon');
            }}
          >
            Got it
          </button>
        </BottomSheet>
      )}
    </section>
  );
}
