import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Article,
  BookmarkSimple,
  Books,
  CaretRight,
  MagnifyingGlass,
  NotePencil,
  Pill,
  Plus,
  PushPin,
  SealCheck,
  Storefront,
  Trash,
} from '@phosphor-icons/react';
import { BottomSheet } from '../components/BottomSheet.jsx';
import {
  EXAM_LABELS,
  GUIDELINE_UPDATES,
  LIBRARY_ARTICLES,
  LIBRARY_BOOKS,
  LIBRARY_TOPICS,
  RX_DISEASES,
  RX_SYSTEMS,
} from '../data/libraryData.js';
import { AVATARS, BOOK_COVERS } from '../data/media.js';
import { BookDetailView } from './BookDetailView.jsx';

const LIB_TABS = [
  { id: 'books', label: 'Books', Icon: Books },
  { id: 'store', label: 'Store', Icon: Storefront },
  { id: 'notes', label: 'Notes', Icon: NotePencil },
  { id: 'guidelines', label: 'Updates', Icon: SealCheck },
  { id: 'rx', label: 'Rx', Icon: Pill },
];

const EXAM_KEYS = ['fcps1', 'mrcp1', 'step2ck', 'plab1'];

export function LibraryView({
  activeExamId,
  notes,
  ownedBookIds,
  bookVotes,
  selectedBookDetail,
  onSetSelectedBookDetail,
  onToggleBookVote,
  onSaveNote,
  onTogglePinNote,
  onDeleteNote,
  onBuyBook,
  showToast,
}) {
  const [tab, setTab] = useState('books'); // 'books' | 'store' | 'notes' | 'guidelines' | 'rx'
  const [search, setSearch] = useState('');
  const [storeExamFilter, setStoreExamFilter] = useState('all'); // 'all' | 'fcps1' | 'mrcp1' | 'step2ck' | 'plab1'
  const [noteTypeFilter, setNoteTypeFilter] = useState('all'); // 'all' | 'articles' | 'notes' | 'pinned'
  const [topicFilter, setTopicFilter] = useState('All');
  const [rxSystemFilter, setRxSystemFilter] = useState('All');

  // Book Modal state
  const [modalBook, setModalBook] = useState(null);
  const [modalTab, setModalTab] = useState('details'); // 'details' | 'contents' | 'sample'
  const [modalRecExam, setModalRecExam] = useState(activeExamId || 'fcps1');
  const [readerPage, setReaderPage] = useState(0);

  // Other Reader / Editor Sheets
  const [activeArticle, setActiveArticle] = useState(null);
  const [activeGuideline, setActiveGuideline] = useState(null);
  const [activeRx, setActiveRx] = useState(null);
  const [editingNote, setEditingNote] = useState(null);
  const [showAuthorInfo, setShowAuthorInfo] = useState(false);

  // Gooey circular tab indicator positioning
  const dockRef = useRef(null);
  const tabRefs = useRef({});
  const [blobX, setBlobX] = useState(null);

  useLayoutEffect(() => {
    const measure = () => {
      const dock = dockRef.current;
      const btn = tabRefs.current[tab];
      if (!dock || !btn) return;
      const dockRect = dock.getBoundingClientRect();
      const btnRect = btn.getBoundingClientRect();
      setBlobX(btnRect.left - dockRect.left + btnRect.width / 2);
    };
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (ro && dockRef.current) ro.observe(dockRef.current);
    window.addEventListener('resize', measure);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [tab, selectedBookDetail]);

  const q = search.trim().toLowerCase();

  const ownedBooks = useMemo(
    () =>
      LIBRARY_BOOKS.filter(
        (b) =>
          ownedBookIds.includes(b.id) &&
          (!q ||
            b.title.toLowerCase().includes(q) ||
            b.author.toLowerCase().includes(q) ||
            b.specialty.toLowerCase().includes(q))
      ),
    [ownedBookIds, q]
  );

  const storeBooks = useMemo(
    () =>
      LIBRARY_BOOKS.filter((b) => {
        if (ownedBookIds.includes(b.id)) return false;
        if (storeExamFilter !== 'all') {
          const rec = b.recByExam[storeExamFilter];
          if (!rec || rec.pct < 85) return false;
        }
        return (
          !q ||
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q) ||
          b.specialty.toLowerCase().includes(q) ||
          b.publisher.toLowerCase().includes(q)
        );
      }),
    [ownedBookIds, storeExamFilter, q]
  );

  // Combined Articles & Notes grouped by Topic (compact rows)
  const groupedEntries = useMemo(() => {
    const entries = [];
    if (noteTypeFilter === 'all' || noteTypeFilter === 'notes' || noteTypeFilter === 'pinned') {
      notes.forEach((n) => {
        if (noteTypeFilter === 'pinned' && !n.pinned) return;
        const topic = n.topic || 'Cardiology';
        if (topicFilter !== 'All' && topic !== topicFilter) return;
        if (q && !n.title.toLowerCase().includes(q) && !n.body.toLowerCase().includes(q) && !topic.toLowerCase().includes(q)) return;
        entries.push({ kind: 'note', topic, data: n });
      });
    }
    if (noteTypeFilter === 'all' || noteTypeFilter === 'articles') {
      LIBRARY_ARTICLES.forEach((a) => {
        if (topicFilter !== 'All' && a.topic !== topicFilter) return;
        if (q && !a.title.toLowerCase().includes(q) && !a.summary.toLowerCase().includes(q) && !a.topic.toLowerCase().includes(q)) return;
        entries.push({ kind: 'article', topic: a.topic, data: a });
      });
    }
    const groups = [];
    LIBRARY_TOPICS.forEach((t) => {
      const items = entries.filter((e) => e.topic === t);
      if (items.length > 0) groups.push({ topic: t, items });
    });
    const other = entries.filter((e) => !LIBRARY_TOPICS.includes(e.topic));
    if (other.length > 0) groups.push({ topic: 'Other', items: other });
    return groups;
  }, [notes, noteTypeFilter, topicFilter, q]);

  const filteredGuidelines = useMemo(
    () =>
      GUIDELINE_UPDATES.filter(
        (g) =>
          !q ||
          g.title.toLowerCase().includes(q) ||
          g.society.toLowerCase().includes(q) ||
          g.topic.toLowerCase().includes(q) ||
          g.whatChanged.toLowerCase().includes(q)
      ),
    [q]
  );

  const groupedRx = useMemo(() => {
    const groups = [];
    RX_SYSTEMS.forEach((sys) => {
      if (rxSystemFilter !== 'All' && rxSystemFilter !== sys) return;
      const items = RX_DISEASES.filter(
        (d) =>
          d.system === sys &&
          (!q ||
            d.disease.toLowerCase().includes(q) ||
            d.firstLineSummary.toLowerCase().includes(q) ||
            d.firstLineRx.toLowerCase().includes(q) ||
            d.boardTrap.toLowerCase().includes(q))
      );
      if (items.length > 0) groups.push({ system: sys, items });
    });
    return groups;
  }, [rxSystemFilter, q]);

  const openBookModal = (book, initialTab = 'details', pageIdx = 0) => {
    setModalBook(book);
    setModalTab(initialTab);
    setModalRecExam(activeExamId || 'fcps1');
    setReaderPage(pageIdx);
  };

  // Dedicated full Book Detail Page
  if (selectedBookDetail) {
    const detailBook = LIBRARY_BOOKS.find((b) => b.id === selectedBookDetail) || LIBRARY_BOOKS[0];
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
            onSetSelectedBookDetail(null);
            window.scrollTo({ top: 0, behavior: 'instant' });
          }}
          onToggleVote={() => onToggleBookVote(detailBook.id, activeExamId)}
          onBuyBook={(bookId) => onBuyBook(bookId)}
          onOpenReaderChapter={(b, pageIdx) => {
            openBookModal(b, 'sample', pageIdx);
          }}
          onSelectRelatedBook={(rel) => {
            onSetSelectedBookDetail(rel.id);
            window.scrollTo({ top: 0, behavior: 'instant' });
          }}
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
              onSetSelectedBookDetail(id);
              window.scrollTo({ top: 0, behavior: 'instant' });
            }}
            onClose={() => setModalBook(null)}
            showToast={showToast}
          />
        )}
      </>
    );
  }

  const renderBookCard = (book, showRecBadge = false) => {
    const owned = ownedBookIds.includes(book.id);
    const rec = book.recByExam[activeExamId] || book.recByExam.fcps1;
    return (
      <button
        key={book.id}
        type="button"
        className="book-card"
        id={`book-card-${book.id}`}
        onClick={() => openBookModal(book, 'details', 0)}
      >
        <div className="book-thumb">
          <img src={BOOK_COVERS[book.cover]} alt={book.title} />
          <span className={`book-badge ${owned ? 'pdf' : 'price'}`}>
            {owned ? 'PDF' : book.price}
          </span>
        </div>
        <span className="book-title">{book.title}</span>
        <span className="book-author">{book.author}</span>
        {showRecBadge && (
          <span className="book-rec-mini tabular">
            {rec.pct}% {EXAM_LABELS[activeExamId]}
          </span>
        )}
      </button>
    );
  };

  return (
    <section aria-label="Library digital books, store, articles, notes, updates and Rx">
      {/* Hidden SVG Gooey Liquid Filter for Circular Icon Tabs */}
      <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute', pointerEvents: 'none' }}>
        <defs>
          <filter id="gooey-liquid-filter">
            <feGaussianBlur in="SourceGraphic" stdDeviation="6.5" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 21 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      <div className="screen-header-row anim-stagger" style={{ '--d': '0ms' }}>
        <div className="phead" style={{ marginBottom: 0 }}>
          <h1>Library</h1>
          <p>Books, store, articles, notes, updates &amp; Rx</p>
        </div>
        <button
          type="button"
          id="btn-new-library-note"
          className="btn-primary btn-sm"
          onClick={() => setEditingNote({ title: '', topic: 'Cardiology', tag: 'Personal Note', body: '' })}
        >
          <Plus size={12} weight="bold" />
          <span>Note</span>
        </button>
      </div>

      {/* Circular Gooey Fluid Liquid Icon Tab Dock */}
      <div className="gooey-tab-dock anim-stagger" id="library-gooey-tabs" ref={dockRef} style={{ '--d': '35ms' }}>
        <div className="gooey-liquid-stage" aria-hidden="true">
          {blobX !== null && (
            <>
              <span
                className="gooey-blob-lead"
                style={{ transform: `translate3d(${blobX - 21}px, 0, 0)` }}
              />
              <span
                className="gooey-blob-trail"
                style={{ transform: `translate3d(${blobX - 16.5}px, 0, 0)` }}
              />
            </>
          )}
        </div>

        {LIB_TABS.map(({ id, label, Icon }) => {
          const isActive = tab === id;
          return (
            <button
              key={id}
              ref={(el) => {
                tabRefs.current[id] = el;
              }}
              type="button"
              id={`lib-tab-${id}`}
              className={`gooey-tab-btn ${isActive ? 'active' : ''}`}
              aria-pressed={isActive}
              onClick={() => {
                setTab(id);
                setSearch('');
              }}
            >
              <span className="gooey-icon-circle">
                <Icon size={18} weight={isActive ? 'fill' : 'regular'} />
              </span>
              <span className="gooey-tab-label">{label}</span>
            </button>
          );
        })}
      </div>

      {/* Frosted Squircle Search */}
      <div className="lab-search-wrap anim-stagger" style={{ '--d': '60ms' }}>
        <MagnifyingGlass size={14} weight="bold" />
        <input
          type="search"
          className="lab-search"
          placeholder={
            tab === 'books'
              ? 'Search your PDF library...'
              : tab === 'store'
              ? 'Search bookstore titles, authors, publishers...'
              : tab === 'notes'
              ? 'Search articles & notes by topic...'
              : tab === 'guidelines'
              ? 'Search society guidelines...'
              : 'Search disease management & Rx...'
          }
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search Library"
        />
      </div>

      {/* ================= TAB 1: BOOKS (My Library & Partner PDFs) ================= */}
      {tab === 'books' && (
        <div className="anim-stagger" style={{ '--d': '85ms' }}>
          <div className="section-label" style={{ marginTop: 2 }}>
            My Library &amp; Partner PDFs ({ownedBooks.length})
          </div>
          {ownedBooks.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 18 }}>
              <p style={{ margin: 0, fontSize: 12, color: 'var(--ink-muted)' }}>No matching PDFs in your shelf.</p>
            </div>
          ) : (
            <div className="books-grid-3" id="books-owned-grid">
              {ownedBooks.map((b) => renderBookCard(b, false))}
            </div>
          )}

          {/* Promo banner jumping into the dedicated Store tab */}
          <div className="author-store-banner" style={{ marginTop: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
              <span className="ios-icon bg-blue" style={{ width: 34, height: 34, borderRadius: 11 }}>
                <Storefront size={17} weight="fill" />
              </span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink)' }}>
                  Explore the Medical Book Store
                </div>
                <div style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>
                  {LIBRARY_BOOKS.length - ownedBookIds.length} exam-rated textbooks &amp; fellow PDFs
                </div>
              </div>
            </div>
            <button
              type="button"
              id="btn-go-store-tab"
              className="btn-primary btn-sm"
              onClick={() => setTab('store')}
            >
              <span>Browse</span>
              <ArrowRight size={12} weight="bold" />
            </button>
          </div>
        </div>
      )}

      {/* ================= TAB 2: STORE (Medical Book Store) ================= */}
      {tab === 'store' && (
        <div className="anim-stagger" style={{ '--d': '85ms' }}>
          <div className="store-hero-glass">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div>
                <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--accent)' }}>
                  the Resident Book Store
                </div>
                <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--ink)', marginTop: 1 }}>
                  Exam-Rated Textbooks &amp; Fellow PDFs
                </div>
              </div>
              <span className="chip chip-accent tabular">{storeBooks.length} titles</span>
            </div>
          </div>

          <div className="lab-pills" style={{ marginBottom: 10 }}>
            <button
              type="button"
              className={`qa-chip ${storeExamFilter === 'all' ? 'active' : ''}`}
              onClick={() => setStoreExamFilter('all')}
            >
              All Exams
            </button>
            {EXAM_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                className={`qa-chip ${storeExamFilter === key ? 'active' : ''}`}
                style={{ whiteSpace: 'nowrap' }}
                onClick={() => setStoreExamFilter(key)}
              >
                Top {EXAM_LABELS[key]}
              </button>
            ))}
          </div>

          {storeBooks.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 20 }}>
              <p style={{ margin: 0, fontSize: 12.5, color: 'var(--ink-muted)' }}>
                All matching store titles are already unlocked in your Library.
              </p>
            </div>
          ) : (
            <div className="books-grid-3" id="books-store-grid">
              {storeBooks.map((b) => renderBookCard(b, true))}
            </div>
          )}

          <div className="author-store-banner">
            <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
              <span className="ios-icon bg-teal" style={{ width: 32, height: 32, borderRadius: 10 }}>
                <Storefront size={16} weight="fill" />
              </span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink)' }}>
                  Publish with the Resident Store
                </div>
                <div style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>
                  Doctors author &amp; sell PDFs — we distribute directly
                </div>
              </div>
            </div>
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={() => setShowAuthorInfo(true)}
            >
              Details
            </button>
          </div>
        </div>
      )}

      {/* ================= TAB 3: NOTES & ARTICLES (Compact Topic Lists) ================= */}
      {tab === 'notes' && (
        <div className="anim-stagger" style={{ '--d': '85ms' }}>
          <div className="chip-row" style={{ marginBottom: 6 }}>
            {[
              { id: 'all', label: `All (${notes.length + LIBRARY_ARTICLES.length})` },
              { id: 'articles', label: `Articles (${LIBRARY_ARTICLES.length})` },
              { id: 'notes', label: `My Notes (${notes.length})` },
              { id: 'pinned', label: `Pinned (${notes.filter((n) => n.pinned).length})` },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                id={`notes-filter-${f.id}`}
                className={`qa-chip ${noteTypeFilter === f.id ? 'active' : ''}`}
                onClick={() => setNoteTypeFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="lab-pills" style={{ marginBottom: 10 }}>
            <button
              type="button"
              className={`qa-chip ${topicFilter === 'All' ? 'active' : ''}`}
              onClick={() => setTopicFilter('All')}
            >
              All Topics
            </button>
            {LIBRARY_TOPICS.map((t) => (
              <button
                key={t}
                type="button"
                className={`qa-chip ${topicFilter === t ? 'active' : ''}`}
                style={{ whiteSpace: 'nowrap' }}
                onClick={() => setTopicFilter(t)}
              >
                {t}
              </button>
            ))}
          </div>

          {groupedEntries.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 18 }}>
              <p style={{ margin: 0, fontSize: 12, color: 'var(--ink-muted)' }}>
                No articles or notes match this topic filter.
              </p>
            </div>
          ) : (
            groupedEntries.map(({ topic, items }) => (
              <div key={topic} style={{ marginBottom: 12 }}>
                <div className="section-label" style={{ marginTop: 4, marginBottom: 6 }}>
                  {topic} · {items.length}
                </div>
                <div className="compact-list-group">
                  {items.map((item) => {
                    if (item.kind === 'note') {
                      const n = item.data;
                      return (
                        <div
                          key={n.id}
                          className="compact-list-row"
                          role="button"
                          tabIndex={0}
                          onClick={() => setEditingNote({ ...n })}
                          onKeyDown={(e) => e.key === 'Enter' && setEditingNote({ ...n })}
                        >
                          <span className="compact-kind-icon note">
                            <NotePencil size={13} weight="fill" />
                          </span>
                          <div className="compact-row-main">
                            <div className="compact-row-title">{n.title}</div>
                            <div className="compact-row-meta">
                              <span>Note</span>
                              <span>·</span>
                              <span>{n.source}</span>
                              <span>·</span>
                              <span>{n.updatedAt}</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            className={`btn-icon ${n.pinned ? 'active' : ''}`}
                            style={{ width: 24, height: 24, minWidth: 24, padding: 0 }}
                            aria-label={n.pinned ? 'Unpin note' : 'Pin note'}
                            onClick={(e) => {
                              e.stopPropagation();
                              onTogglePinNote(n.id);
                            }}
                          >
                            <PushPin size={12} weight={n.pinned ? 'fill' : 'regular'} />
                          </button>
                        </div>
                      );
                    }
                    const art = item.data;
                    return (
                      <button
                        key={art.id}
                        type="button"
                        className="compact-list-row"
                        onClick={() => setActiveArticle(art)}
                      >
                        <span className="compact-kind-icon article">
                          <Article size={13} weight="fill" />
                        </span>
                        <div className="compact-row-main">
                          <div className="compact-row-title">{art.title}</div>
                          <div className="compact-row-meta">
                            <span>Article</span>
                            <span>·</span>
                            <span>{art.journal}</span>
                            <span>·</span>
                            <span className="tabular">{art.readTime}</span>
                          </div>
                        </div>
                        <CaretRight size={13} weight="bold" style={{ color: 'var(--ink-muted)', flexShrink: 0 }} />
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ================= TAB 4: GUIDELINES UPDATES (Editorial Frosted Boxes) ================= */}
      {tab === 'guidelines' && (
        <div className="anim-stagger" style={{ '--d': '85ms' }}>
          {filteredGuidelines.map((gd) => (
            <button
              key={gd.id}
              type="button"
              className="guideline-card"
              onClick={() => setActiveGuideline(gd)}
            >
              <div className="note-card-head" style={{ marginBottom: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                  <span className="chip chip-accent">{gd.society} · {gd.year}</span>
                  <span className="chip">{gd.topic}</span>
                </div>
                <span className="tabular" style={{ fontSize: 10, fontWeight: 700, color: 'var(--ink-muted)' }}>
                  {gd.examRelevance}
                </span>
              </div>
              <h3 className="guideline-title">{gd.title}</h3>
              <p className="guideline-summary">{gd.summary}</p>
              <div className="guideline-diff-grid">
                <div className="guideline-diff good">
                  <span>Updated Rule</span>
                  <p>{gd.whatChanged}</p>
                </div>
                <div className="guideline-diff bad">
                  <span>Old Trap</span>
                  <p>{gd.oldTrap}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* ================= TAB 5: RX (Disease Management by Organ System) ================= */}
      {tab === 'rx' && (
        <div className="anim-stagger" style={{ '--d': '85ms' }}>
          <div className="lab-pills" style={{ marginBottom: 10 }}>
            <button
              type="button"
              className={`qa-chip ${rxSystemFilter === 'All' ? 'active' : ''}`}
              onClick={() => setRxSystemFilter('All')}
            >
              All Systems
            </button>
            {RX_SYSTEMS.map((sys) => (
              <button
                key={sys}
                type="button"
                className={`qa-chip ${rxSystemFilter === sys ? 'active' : ''}`}
                style={{ whiteSpace: 'nowrap' }}
                onClick={() => setRxSystemFilter(sys)}
              >
                {sys}
              </button>
            ))}
          </div>

          {groupedRx.map(({ system, items }) => (
            <div key={system} style={{ marginBottom: 12 }}>
              <div className="section-label" style={{ marginTop: 4, marginBottom: 6 }}>
                {system} · {items.length} {items.length === 1 ? 'protocol' : 'protocols'}
              </div>
              {items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="rx-card"
                  onClick={() => setActiveRx(item)}
                >
                  <div className="note-card-head">
                    <h3 className="note-card-title">{item.disease}</h3>
                    <span className={`chip ${item.urgency === 'Emergency' ? 'chip-danger' : 'chip-warning'}`} style={{ height: 19, fontSize: 9.5 }}>
                      {item.urgency}
                    </span>
                  </div>
                  <div className="rx-first-line">
                    <strong>1st-Line:</strong> {item.firstLineSummary}
                  </div>
                  <div className="rx-trap">{item.boardTrap}</div>
                </button>
              ))}
            </div>
          ))}
        </div>
      )}

      {/* Book Modal (Details / Contents / Sample + Rec Meter + Full Page Link) */}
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
            onSetSelectedBookDetail(id);
            window.scrollTo({ top: 0, behavior: 'instant' });
          }}
          onClose={() => setModalBook(null)}
          showToast={showToast}
        />
      )}

      {/* Article Reader Sheet */}
      {activeArticle && (
        <BottomSheet title={`${activeArticle.topic} · Article`} onClose={() => setActiveArticle(null)}>
          <h3 style={{ margin: '0 0 4px', fontSize: 15.5, fontWeight: 800, lineHeight: 1.3 }}>
            {activeArticle.title}
          </h3>
          <div style={{ fontSize: 11, color: 'var(--ink-muted)', marginBottom: 10 }}>
            {activeArticle.journal} · {activeArticle.readTime} read
          </div>
          <p style={{ fontSize: 12.5, lineHeight: 1.56, color: 'var(--ink-secondary)', margin: '0 0 10px' }}>
            {activeArticle.summary}
          </p>
          <div className="section-label" style={{ marginTop: 4 }}>Key Clinical Takeaways</div>
          <div className="card-subtle" style={{ marginBottom: 12 }}>
            {activeArticle.keyPoints.map((pt) => (
              <div key={pt} style={{ fontSize: 12, lineHeight: 1.48, padding: '4px 0' }}>• {pt}</div>
            ))}
          </div>
          <button
            type="button"
            className="btn-primary"
            style={{ width: '100%' }}
            onClick={() => {
              onSaveNote({
                title: activeArticle.title,
                topic: activeArticle.topic,
                tag: `${activeArticle.topic} · Article`,
                source: activeArticle.journal,
                body: activeArticle.keyPoints.map((p) => `• ${p}`).join('\n'),
              });
              setActiveArticle(null);
              showToast('Article takeaways saved to Notes');
            }}
          >
            Save Takeaway to Notes
          </button>
        </BottomSheet>
      )}

      {/* Guideline Update Sheet */}
      {activeGuideline && (
        <BottomSheet title={`${activeGuideline.society} · ${activeGuideline.year}`} onClose={() => setActiveGuideline(null)}>
          <span className="chip chip-accent" style={{ marginBottom: 8 }}>{activeGuideline.examRelevance}</span>
          <h3 style={{ margin: '0 0 6px', fontSize: 15.5, fontWeight: 800, lineHeight: 1.3 }}>
            {activeGuideline.title}
          </h3>
          <p style={{ fontSize: 12.5, lineHeight: 1.54, color: 'var(--ink-secondary)', margin: '0 0 10px' }}>
            {activeGuideline.summary}
          </p>
          <div className="guideline-diff-grid" style={{ marginBottom: 12 }}>
            <div className="guideline-diff good">
              <span>Updated Rule</span>
              <p>{activeGuideline.whatChanged}</p>
            </div>
            <div className="guideline-diff bad">
              <span>Old Trap</span>
              <p>{activeGuideline.oldTrap}</p>
            </div>
          </div>
          <div className="card-subtle" style={{ marginBottom: 12 }}>
            {activeGuideline.bullets.map((b) => (
              <div key={b} style={{ fontSize: 12, lineHeight: 1.48, padding: '3px 0' }}>• {b}</div>
            ))}
          </div>
          <button
            type="button"
            className="btn-primary"
            style={{ width: '100%' }}
            onClick={() => {
              onSaveNote({
                title: `${activeGuideline.society} (${activeGuideline.year}): ${activeGuideline.title}`,
                topic: activeGuideline.topic,
                tag: 'Guideline Update',
                source: activeGuideline.society,
                body: `Updated Rule: ${activeGuideline.whatChanged}\nOld Trap: ${activeGuideline.oldTrap}\n\n${activeGuideline.bullets.map((b) => `• ${b}`).join('\n')}`,
              });
              setActiveGuideline(null);
              showToast('Guideline update saved to Notes');
            }}
          >
            Save Update to Notes
          </button>
        </BottomSheet>
      )}

      {/* Disease Management Rx Sheet */}
      {activeRx && (
        <BottomSheet title={activeRx.disease} onClose={() => setActiveRx(null)}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
            <span className="chip chip-accent">{activeRx.system}</span>
            <span className={`chip ${activeRx.urgency === 'Emergency' ? 'chip-danger' : 'chip-warning'}`}>
              {activeRx.urgency}
            </span>
          </div>
          <div className="section-label" style={{ marginTop: 4 }}>Immediate Bedside Step</div>
          <p style={{ fontSize: 12.5, lineHeight: 1.5, color: 'var(--ink-secondary)', margin: '0 0 8px' }}>
            {activeRx.immediateStep}
          </p>
          <div className="section-label">1st-Line Rx &amp; Dosing</div>
          <div className="card-subtle" style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ink)', lineHeight: 1.48, marginBottom: 8 }}>
            {activeRx.firstLineRx}
          </div>
          <div className="section-label">Escalation</div>
          <p style={{ fontSize: 12.5, lineHeight: 1.5, color: 'var(--ink-secondary)', margin: '0 0 8px' }}>
            {activeRx.escalationRx}
          </p>
          <div className="rx-trap" style={{ marginBottom: 8 }}>{activeRx.boardTrap}</div>
          <div className="section-label">Monitoring</div>
          <p style={{ fontSize: 12, lineHeight: 1.48, color: 'var(--ink-muted)', margin: '0 0 12px' }}>
            {activeRx.monitoring}
          </p>
          <button
            type="button"
            className="btn-primary"
            style={{ width: '100%' }}
            onClick={() => {
              onSaveNote({
                title: `${activeRx.disease} Management`,
                topic: activeRx.system === 'Cardiovascular' ? 'Cardiology' : activeRx.system === 'Endocrine' ? 'Endocrinology' : 'Respiratory',
                tag: 'Rx · Protocol',
                source: `Library · ${activeRx.system}`,
                body: `Immediate: ${activeRx.immediateStep}\n1st-Line: ${activeRx.firstLineRx}\nEscalation: ${activeRx.escalationRx}\nTrap: ${activeRx.boardTrap}`,
              });
              setActiveRx(null);
              showToast('Disease protocol saved to Notes');
            }}
          >
            Save Protocol to Notes
          </button>
        </BottomSheet>
      )}

      {/* Note Composer / Editor Sheet */}
      {editingNote && (
        <BottomSheet
          title={editingNote.id ? 'Edit Digital Note' : 'New Digital Note'}
          onClose={() => setEditingNote(null)}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <input
              type="text"
              className="field-input"
              placeholder="Note title (e.g. Hyperkalemia ECG sequence)"
              value={editingNote.title}
              onChange={(e) => setEditingNote((prev) => ({ ...prev, title: e.target.value }))}
            />
            <select
              className="field-input"
              value={editingNote.topic || 'Cardiology'}
              onChange={(e) => setEditingNote((prev) => ({ ...prev, topic: e.target.value }))}
              aria-label="Note topic"
            >
              {LIBRARY_TOPICS.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            <textarea
              className="note-textarea"
              placeholder="Write your clinical note, mnemonic, or guideline checklist..."
              value={editingNote.body}
              onChange={(e) => setEditingNote((prev) => ({ ...prev, body: e.target.value }))}
            />
            <div style={{ display: 'flex', gap: 8 }}>
              {editingNote.id && (
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ color: 'var(--danger)' }}
                  onClick={() => {
                    onDeleteNote(editingNote.id);
                    setEditingNote(null);
                    showToast('Note deleted');
                  }}
                >
                  <Trash size={14} weight="bold" />
                </button>
              )}
              <button
                type="button"
                className="btn-primary"
                style={{ flex: 1 }}
                disabled={!editingNote.title.trim()}
                onClick={() => {
                  onSaveNote(editingNote);
                  setEditingNote(null);
                  showToast(editingNote.id ? 'Note updated' : 'Note saved to Library');
                }}
              >
                Save Note
              </button>
            </div>
          </div>
        </BottomSheet>
      )}

      {/* Doctor Author Distribution Info */}
      {showAuthorInfo && (
        <BottomSheet title="the Resident Store · Authors" onClose={() => setShowAuthorInfo(false)}>
          <p style={{ fontSize: 13, lineHeight: 1.56, color: 'var(--ink-secondary)', margin: '0 0 10px' }}>
            Verified fellows and residents can publish their own PDF handbooks, ECG atlases, and high-yield guides directly inside the <strong>Library Store</strong>.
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

function BookModal({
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
      {/* Cover + Key Publishing Info */}
      <div style={{ display: 'flex', gap: 11, marginBottom: 10 }}>
        <div className="book-thumb" style={{ width: 76, flexShrink: 0, marginBottom: 0 }}>
          <img src={BOOK_COVERS[book.cover]} alt={book.title} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 9.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--accent)' }}>
            {book.publisher}
          </div>
          <div style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--ink)', lineHeight: 1.24, marginTop: 1 }}>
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
            <div style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--ink)' }}>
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

      {/* Modal Sub-Tabs: Details | Contents | Sample/Reader */}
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
                showToast('Saved excerpt to Library → Notes');
              }}
            >
              <BookmarkSimple size={12} weight="bold" />
              <span>Save Excerpt to Notes</span>
            </button>
          )}
        </div>
      )}

      {/* Link to Dedicated Full Book Detail Page */}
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
