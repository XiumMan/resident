import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Article,
  Books,
  CaretRight,
  Clock,
  MagnifyingGlass,
  NotePencil,
  Pill,
  Play,
  PlayCircle,
  Plus,
  PushPin,
  SealCheck,
} from '@phosphor-icons/react';
import { BookModal } from '../components/BookModal.jsx';
import { BottomSheet } from '../components/BottomSheet.jsx';
import { COURSE_CATEGORIES, SHORT_COURSES } from '../data/coursesData.js';
import {
  GUIDELINE_UPDATES,
  LIBRARY_ARTICLES,
  LIBRARY_BOOKS,
  LIBRARY_TOPICS,
  RX_DISEASES,
  RX_SYSTEMS,
} from '../data/libraryData.js';
import { BOOK_COVERS } from '../data/media.js';
import { BookDetailView } from './BookDetailView.jsx';
import { BookStoreView } from './BookStoreView.jsx';
import { ClinicalDocumentView } from './ClinicalDocumentView.jsx';
import { LearnView } from './LearnView.jsx';

const LIB_TABS = [
  { id: 'books', label: 'Books', Icon: Books },
  { id: 'courses', label: 'Learn', Icon: PlayCircle },
  { id: 'notes', label: 'Notes', Icon: NotePencil },
  { id: 'guidelines', label: 'Updates', Icon: SealCheck },
  { id: 'rx', label: 'Rx', Icon: Pill },
];

export function LibraryView({
  activeExamId,
  notes,
  ownedBookIds,
  bookVotes,
  libraryRoute,
  courseStates,
  onSetLibraryRoute,
  onUpdateCourseState,
  onOpenGlossary,
  onSaveChapterNote,
  onToggleBookVote,
  onSaveNote,
  onTogglePinNote,
  onDeleteNote,
  onBuyBook,
  showToast,
}) {
  const [search, setSearch] = useState('');
  const [courseCategory, setCourseCategory] = useState('All');
  const [noteTypeFilter, setNoteTypeFilter] = useState('all'); // 'all' | 'articles' | 'notes' | 'pinned'
  const [topicFilter, setTopicFilter] = useState('All');
  const [rxSystemFilter, setRxSystemFilter] = useState('All');

  // Book preview modal & Rx sheet
  const [modalBook, setModalBook] = useState(null);
  const [modalTab, setModalTab] = useState('details');
  const [modalRecExam, setModalRecExam] = useState(activeExamId || 'fcps1');
  const [readerPage, setReaderPage] = useState(0);
  const [activeRx, setActiveRx] = useState(null);

  const tab = libraryRoute.tab || 'books';
  const setTab = (nextTab) => {
    onSetLibraryRoute({ view: 'home', tab: nextTab });
    setSearch('');
  };

  // Gooey circular tab indicator positioning
  const dockRef = useRef(null);
  const tabRefs = useRef({});
  const [blobX, setBlobX] = useState(null);

  useLayoutEffect(() => {
    if (libraryRoute.view !== 'home') return undefined;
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
  }, [tab, libraryRoute.view]);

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

  const unownedCount = Math.max(0, LIBRARY_BOOKS.length - ownedBookIds.length);

  // Combined Articles & Notes grouped by Topic (compact list rows)
  const groupedEntries = useMemo(() => {
    const entries = [];
    if (noteTypeFilter === 'all' || noteTypeFilter === 'notes' || noteTypeFilter === 'pinned') {
      notes.forEach((n) => {
        if (noteTypeFilter === 'pinned' && !n.pinned) return;
        const topic = n.topic || 'Cardiology';
        if (topicFilter !== 'All' && topic !== topicFilter) return;
        if (q && !n.title.toLowerCase().includes(q) && !(n.body || '').toLowerCase().includes(q) && !topic.toLowerCase().includes(q)) return;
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

  const filteredCourses = useMemo(
    () =>
      SHORT_COURSES.filter((c) => {
        if (courseCategory !== 'All' && c.category !== courseCategory) return false;
        if (!q) return true;
        return (
          c.title.toLowerCase().includes(q) ||
          c.subtitle.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q) ||
          c.speaker.toLowerCase().includes(q)
        );
      }),
    [courseCategory, q]
  );

  const featuredCourse = useMemo(
    () => SHORT_COURSES.find((c) => c.examTags.includes(activeExamId)) || SHORT_COURSES[0],
    [activeExamId]
  );

  const openBookModal = (book, initialTab = 'details', pageIdx = 0) => {
    setModalBook(book);
    setModalTab(initialTab);
    setModalRecExam(activeExamId || 'fcps1');
    setReaderPage(pageIdx);
  };

  // ================= SUB-ROUTE: SHORT COURSE VIDEO PLAYER =================
  if (libraryRoute.view === 'course') {
    const activeCourse = SHORT_COURSES.find((c) => c.id === libraryRoute.courseId) || featuredCourse;
    return (
      <LearnView
        course={activeCourse}
        courseState={courseStates?.[activeCourse.id]}
        onUpdateCourseState={(updater) => onUpdateCourseState?.(activeCourse.id, updater)}
        onBackToCourses={() => {
          onUpdateCourseState?.(activeCourse.id, (prev) => ({ ...prev, videoPlaying: false }));
          onSetLibraryRoute({ view: 'home', tab: 'courses' });
          window.scrollTo({ top: 0, behavior: 'instant' });
        }}
        onOpenGlossary={onOpenGlossary}
        onSaveChapterNote={onSaveChapterNote}
        showToast={showToast}
      />
    );
  }

  // ================= SUB-ROUTE: SEPARATE BOOK STORE SECTION =================
  if (libraryRoute.view === 'store') {
    return (
      <BookStoreView
        activeExamId={activeExamId}
        ownedBookIds={ownedBookIds}
        bookVotes={bookVotes}
        onBackToLibrary={() => {
          onSetLibraryRoute({ view: 'home', tab: 'books' });
          window.scrollTo({ top: 0, behavior: 'instant' });
        }}
        onOpenBookDetail={(bookId) => {
          onSetLibraryRoute({ view: 'book-detail', bookId, returnTo: 'store' });
          window.scrollTo({ top: 0, behavior: 'instant' });
        }}
        onBuyBook={onBuyBook}
        onSaveNote={onSaveNote}
        showToast={showToast}
      />
    );
  }

  // ================= SUB-ROUTE: DEDICATED BOOK DETAIL PAGE =================
  if (libraryRoute.view === 'book-detail') {
    const detailBook = LIBRARY_BOOKS.find((b) => b.id === libraryRoute.bookId) || LIBRARY_BOOKS[0];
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
            onSetLibraryRoute(
              libraryRoute.returnTo === 'store'
                ? { view: 'store', tab: 'books' }
                : { view: 'home', tab: 'books' }
            );
            window.scrollTo({ top: 0, behavior: 'instant' });
          }}
          onToggleVote={() => onToggleBookVote(detailBook.id, activeExamId)}
          onBuyBook={onBuyBook}
          onOpenReaderChapter={(b, pageIdx) => openBookModal(b, 'sample', pageIdx)}
          onSelectRelatedBook={(rel) => {
            onSetLibraryRoute({ view: 'book-detail', bookId: rel.id, returnTo: libraryRoute.returnTo || 'home' });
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
              onSetLibraryRoute({ view: 'book-detail', bookId: id, returnTo: libraryRoute.returnTo || 'home' });
              window.scrollTo({ top: 0, behavior: 'instant' });
            }}
            onClose={() => setModalBook(null)}
            showToast={showToast}
          />
        )}
      </>
    );
  }

  // ================= SUB-ROUTE: FULL-PAGE DOCUMENT READER & NOTE EDITOR =================
  if (libraryRoute.view === 'doc' || libraryRoute.view === 'note-editor') {
    const isEditor = libraryRoute.view === 'note-editor';
    const docKind = isEditor ? 'note' : libraryRoute.kind;
    let docObj = null;
    if (isEditor) {
      docObj = libraryRoute.note || null;
    } else if (docKind === 'note') {
      docObj = notes.find((n) => n.id === libraryRoute.id) || null;
    } else if (docKind === 'article') {
      docObj = LIBRARY_ARTICLES.find((a) => a.id === libraryRoute.id) || null;
    } else if (docKind === 'guideline') {
      docObj = GUIDELINE_UPDATES.find((g) => g.id === libraryRoute.id) || null;
    }

    const returnTab = libraryRoute.returnTab || (docKind === 'guideline' ? 'guidelines' : 'notes');

    return (
      <ClinicalDocumentView
        key={`${libraryRoute.view}-${docKind}-${libraryRoute.id || 'new'}`}
        mode={isEditor ? (docObj?.id ? 'edit' : 'new') : 'read'}
        kind={docKind}
        doc={docObj}
        notes={notes}
        onBack={() => {
          onSetLibraryRoute({ view: 'home', tab: returnTab });
          window.scrollTo({ top: 0, behavior: 'instant' });
        }}
        onEditNote={() => {
          onSetLibraryRoute({ view: 'note-editor', note: docObj, returnTab: 'notes' });
          window.scrollTo({ top: 0, behavior: 'instant' });
        }}
        onCancelEdit={() => {
          if (docObj?.id) {
            onSetLibraryRoute({ view: 'doc', kind: 'note', id: docObj.id, returnTab: 'notes' });
          } else {
            onSetLibraryRoute({ view: 'home', tab: returnTab });
          }
          window.scrollTo({ top: 0, behavior: 'instant' });
        }}
        onSaveFullNote={(savedNote) => {
          const savedId = onSaveNote(savedNote);
          onSetLibraryRoute({ view: 'doc', kind: 'note', id: savedId || savedNote.id, returnTab: 'notes' });
          window.scrollTo({ top: 0, behavior: 'instant' });
        }}
        onTogglePinNote={onTogglePinNote}
        onDeleteNote={onDeleteNote}
        onSaveCopyToNotes={(srcDoc, srcKind, srcSections) => {
          onSaveNote({
            title: srcDoc.title,
            subtitle: srcDoc.subtitle || srcDoc.summary || '',
            topic: srcDoc.topic,
            tag: srcKind === 'guideline' ? 'Guideline Update' : `${srcDoc.topic} · Article`,
            source: srcKind === 'guideline' ? `${srcDoc.society} (${srcDoc.year})` : srcDoc.journal,
            body: srcDoc.summary || srcDoc.subtitle || srcDoc.title,
            sections: srcSections,
          });
        }}
        onOpenRelated={(relKind, relId) => {
          onSetLibraryRoute({ view: 'doc', kind: relKind, id: relId, returnTab: relKind === 'guideline' ? 'guidelines' : 'notes' });
          window.scrollTo({ top: 0, behavior: 'instant' });
        }}
        showToast={showToast}
      />
    );
  }

  // ================= MAIN LIBRARY VIEW (5 Circular Gooey Tabs) =================
  return (
    <section aria-label="Library books, short courses, full clinical notes, updates and Rx">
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
          <p>Books, short courses, clinical notes, updates &amp; Rx</p>
        </div>
        <button
          type="button"
          id="btn-new-library-note"
          className="btn-primary btn-sm"
          onClick={() => {
            onSetLibraryRoute({ view: 'note-editor', note: null, returnTab: tab === 'courses' ? 'notes' : tab });
            window.scrollTo({ top: 0, behavior: 'instant' });
          }}
        >
          <Plus size={12} weight="bold" />
          <span>Note</span>
        </button>
      </div>

      {/* 5 Circular Gooey Fluid Liquid Icon Tabs */}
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
              onClick={() => setTab(id)}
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
              : tab === 'courses'
              ? 'Search short clinical courses...'
              : tab === 'notes'
              ? 'Search full articles & notes by topic...'
              : tab === 'guidelines'
              ? 'Search society guidelines...'
              : 'Search disease management & Rx...'
          }
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search Library"
        />
      </div>

      {/* ================= TAB 1: BOOKS + GRAPHIC BOOK STORE LINK CARD ================= */}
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
              {ownedBooks.map((book) => (
                <button
                  key={book.id}
                  type="button"
                  className="book-card"
                  id={`book-card-${book.id}`}
                  onClick={() => openBookModal(book, 'details', 0)}
                >
                  <div className="book-thumb">
                    <img src={BOOK_COVERS[book.cover]} alt={book.title} />
                    <span className="book-badge pdf">PDF</span>
                  </div>
                  <span className="book-title">{book.title}</span>
                  <span className="book-author">{book.author}</span>
                </button>
              ))}
            </div>
          )}

          {/* Prominent Graphic Store Showcase Card -> Opens Separate BookStoreView Section */}
          <button
            type="button"
            id="card-open-book-store"
            className="store-graphic-card"
            onClick={() => {
              onSetLibraryRoute({ view: 'store', tab: 'books' });
              window.scrollTo({ top: 0, behavior: 'instant' });
            }}
          >
            <svg className="store-card-orbits" viewBox="0 0 220 140" aria-hidden="true">
              <circle cx="170" cy="70" r="88" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1.2" />
              <circle cx="170" cy="70" r="58" fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth="1" />
            </svg>

            <div className="store-card-copy">
              <span className="store-card-eyebrow">Medical Book Store</span>
              <h2 className="store-card-title">Browse &amp; Buy Exam Textbooks</h2>
              <p className="store-card-sub">
                {unownedCount} publisher &amp; fellow PDFs with exam recommendation meters
              </p>
              <span className="btn-hero-white" style={{ height: 30, padding: '0 12px', fontSize: 11.5 }}>
                <span>Open Store</span>
                <ArrowRight size={12} weight="bold" />
              </span>
            </div>

            <div className="store-card-fan" aria-hidden="true">
              <img className="fan-cover fan-left" src={BOOK_COVERS.b9} alt="" />
              <img className="fan-cover fan-center" src={BOOK_COVERS.b10} alt="" />
              <img className="fan-cover fan-right" src={BOOK_COVERS.b11} alt="" />
            </div>
          </button>
        </div>
      )}

      {/* ================= TAB 2: LEARN — SHORT CLINICAL VIDEO COURSES ================= */}
      {tab === 'courses' && (
        <div className="anim-stagger" id="library-courses-catalog" style={{ '--d': '85ms' }}>
          {/* Featured Course Banner for Active Exam */}
          <button
            type="button"
            id={`course-featured-${featuredCourse.id}`}
            className="course-hero-card"
            onClick={() => {
              onSetLibraryRoute({ view: 'course', tab: 'courses', courseId: featuredCourse.id });
              window.scrollTo({ top: 0, behavior: 'instant' });
            }}
          >
            <img className="course-hero-bg" src={featuredCourse.thumbnail} alt="" aria-hidden="true" />
            <div className="course-hero-scrim" />
            <div className="course-hero-body">
              <div className="course-hero-top">
                <span className="course-hero-badge">Recommended · {featuredCourse.level}</span>
                <span className="course-hero-dur tabular">
                  <Clock size={11} weight="bold" />
                  <span>{featuredCourse.durationLabel}</span>
                </span>
              </div>
              <h2 className="course-hero-title">{featuredCourse.title}</h2>
              <p className="course-hero-sub">{featuredCourse.subtitle}</p>
              <div className="course-hero-foot">
                <span className="course-speaker-mini">
                  <img src={featuredCourse.speakerAvatar} alt={featuredCourse.speaker} />
                  <span>{featuredCourse.speaker}</span>
                </span>
                <span className="btn-hero-white" style={{ height: 29, padding: '0 11px', fontSize: 11 }}>
                  <Play size={11} weight="fill" />
                  <span>Start Course</span>
                </span>
              </div>
            </div>
          </button>

          {/* Category Filter Chips */}
          <div className="lab-pills" style={{ marginBottom: 10 }}>
            {COURSE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                id={`course-cat-${cat.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                className={`qa-chip ${courseCategory === cat ? 'active' : ''}`}
                onClick={() => setCourseCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="section-label" style={{ marginTop: 2 }}>
            Short Video Courses ({filteredCourses.length})
          </div>

          {filteredCourses.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 18 }}>
              <p style={{ margin: 0, fontSize: 12, color: 'var(--ink-muted)' }}>
                No courses match this category or search.
              </p>
            </div>
          ) : (
            <div className="courses-list">
              {filteredCourses.map((course) => {
                const isRec = course.examTags.includes(activeExamId);
                return (
                  <button
                    key={course.id}
                    type="button"
                    id={`course-card-${course.id}`}
                    className="course-card"
                    onClick={() => {
                      onSetLibraryRoute({ view: 'course', tab: 'courses', courseId: course.id });
                      window.scrollTo({ top: 0, behavior: 'instant' });
                    }}
                  >
                    <div className="course-thumb-wrap">
                      <img src={course.thumbnail} alt={course.title} />
                      <span className="course-play-badge" aria-hidden="true">
                        <Play size={12} weight="fill" />
                      </span>
                      <span className="course-dur-pill tabular">{course.durationLabel}</span>
                    </div>

                    <div className="course-card-body">
                      <div className="course-card-tags">
                        <span className="chip chip-accent" style={{ height: 18, fontSize: 9.2 }}>
                          {course.category}
                        </span>
                        {isRec && (
                          <span className="chip chip-correct" style={{ height: 18, fontSize: 9.2 }}>
                            Exam Pick
                          </span>
                        )}
                      </div>
                      <h3 className="course-card-title">{course.title}</h3>
                      <p className="course-card-sub">{course.subtitle}</p>
                      <div className="course-card-foot">
                        <span className="course-speaker-mini light">
                          <img src={course.speakerAvatar} alt={course.speaker} />
                          <span>{course.speaker}</span>
                        </span>
                        <span className="course-watch-pill tabular">
                          {course.chapters.length} ch · Watch
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 3: COMBINED ARTICLES & NOTES (Compact Rows -> Full Pages) ================= */}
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
                      const secCount = n.sections?.length || 3;
                      return (
                        <div
                          key={n.id}
                          className="compact-list-row"
                          role="button"
                          tabIndex={0}
                          onClick={() => {
                            onSetLibraryRoute({ view: 'doc', kind: 'note', id: n.id, returnTab: 'notes' });
                            window.scrollTo({ top: 0, behavior: 'instant' });
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              onSetLibraryRoute({ view: 'doc', kind: 'note', id: n.id, returnTab: 'notes' });
                              window.scrollTo({ top: 0, behavior: 'instant' });
                            }
                          }}
                        >
                          <span className="compact-kind-icon note">
                            <NotePencil size={13} weight="fill" />
                          </span>
                          <div className="compact-row-main">
                            <div className="compact-row-title">{n.title}</div>
                            <div className="compact-row-meta">
                              <span>Full Note</span>
                              <span>·</span>
                              <span className="tabular">{secCount} sections</span>
                              <span>·</span>
                              <span>{n.readTime || n.updatedAt}</span>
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
                        onClick={() => {
                          onSetLibraryRoute({ view: 'doc', kind: 'article', id: art.id, returnTab: 'notes' });
                          window.scrollTo({ top: 0, behavior: 'instant' });
                        }}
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

      {/* ================= TAB 3: GUIDELINES UPDATES (Editorial Boxes -> Full Page) ================= */}
      {tab === 'guidelines' && (
        <div className="anim-stagger" style={{ '--d': '85ms' }}>
          {filteredGuidelines.map((gd) => (
            <button
              key={gd.id}
              type="button"
              className="guideline-card"
              onClick={() => {
                onSetLibraryRoute({ view: 'doc', kind: 'guideline', id: gd.id, returnTab: 'guidelines' });
                window.scrollTo({ top: 0, behavior: 'instant' });
              }}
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
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 9, fontSize: 11, fontWeight: 700, color: 'var(--accent)' }}>
                <span className="tabular">{gd.sections?.length || 3} sections · {gd.readTime}</span>
                <span>Read full update →</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* ================= TAB 4: RX (Disease Management by Organ System) ================= */}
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

      {/* Book Modal for Books shelf */}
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
            onSetLibraryRoute({ view: 'book-detail', bookId: id, returnTo: 'home' });
            window.scrollTo({ top: 0, behavior: 'instant' });
          }}
          onClose={() => setModalBook(null)}
          showToast={showToast}
        />
      )}

      {/* Rx Disease Management Sheet */}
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
                title: `${activeRx.disease} Management Protocol`,
                topic:
                  activeRx.system === 'Cardiovascular'
                    ? 'Cardiology'
                    : activeRx.system === 'Endocrine'
                    ? 'Endocrinology'
                    : activeRx.system === 'Neurology'
                    ? 'Neurology'
                    : activeRx.system === 'Renal & Hematology'
                    ? 'Renal & Acid-Base'
                    : activeRx.system === 'Infectious & Rheumatology'
                    ? 'Rheumatology'
                    : 'Respiratory',
                tag: 'Rx · Protocol',
                source: `Library · ${activeRx.system}`,
                body: `Immediate: ${activeRx.immediateStep}\n\n1st-Line: ${activeRx.firstLineRx}\n\nEscalation: ${activeRx.escalationRx}\n\nTrap: ${activeRx.boardTrap}\n\nMonitoring: ${activeRx.monitoring}`,
              });
              setActiveRx(null);
              showToast('Disease protocol saved to Library → Notes');
            }}
          >
            Save Full Protocol to Notes
          </button>
        </BottomSheet>
      )}
    </section>
  );
}
