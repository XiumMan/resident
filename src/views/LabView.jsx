import { useMemo, useState } from 'react';
import {
  Article,
  BookmarkSimple,
  Books,
  Flask,
  MagnifyingGlass,
  NotePencil,
  Pill,
  Plus,
  PushPin,
  Storefront,
  Trash,
} from '@phosphor-icons/react';
import { BottomSheet } from '../components/BottomSheet.jsx';
import { LAB_ARTICLES, LAB_BOOKS, LAB_RX } from '../data/labData.js';
import { BOOK_COVERS } from '../data/media.js';

export function LabView({
  notes,
  ownedBookIds,
  onSaveNote,
  onTogglePinNote,
  onDeleteNote,
  onBuyBook,
  onOpenRefLabs,
  showToast,
}) {
  const [tab, setTab] = useState('books'); // 'books' | 'notes' | 'articles' | 'rx'
  const [search, setSearch] = useState('');
  const [bookFilter, setBookFilter] = useState('all'); // 'all' | 'owned' | 'store'
  const [noteFilter, setNoteFilter] = useState('all'); // 'all' | 'pinned'
  const [rxCat, setRxCat] = useState('All');

  const [readerBook, setReaderBook] = useState(null);
  const [readerPage, setReaderPage] = useState(0);
  const [activeArticle, setActiveArticle] = useState(null);
  const [activeRx, setActiveRx] = useState(null);
  const [editingNote, setEditingNote] = useState(null); // { id?, title, tag, body }
  const [showAuthorInfo, setShowAuthorInfo] = useState(false);

  const q = search.trim().toLowerCase();

  const partnerBooks = useMemo(
    () =>
      LAB_BOOKS.filter(
        (b) =>
          ownedBookIds.includes(b.id) &&
          (!q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.examTag.toLowerCase().includes(q))
      ),
    [ownedBookIds, q]
  );

  const storeBooks = useMemo(
    () =>
      LAB_BOOKS.filter(
        (b) =>
          !ownedBookIds.includes(b.id) &&
          (!q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.examTag.toLowerCase().includes(q))
      ),
    [ownedBookIds, q]
  );

  const filteredNotes = useMemo(
    () =>
      notes.filter((n) => {
        if (noteFilter === 'pinned' && !n.pinned) return false;
        return !q || n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q) || n.tag.toLowerCase().includes(q);
      }),
    [notes, noteFilter, q]
  );

  const filteredArticles = useMemo(
    () =>
      LAB_ARTICLES.filter(
        (a) => !q || a.title.toLowerCase().includes(q) || a.tag.toLowerCase().includes(q) || a.journal.toLowerCase().includes(q)
      ),
    [q]
  );

  const rxCats = useMemo(() => ['All', ...new Set(LAB_RX.map((r) => r.cat))], []);
  const filteredRx = useMemo(
    () =>
      LAB_RX.filter((r) => {
        if (rxCat !== 'All' && r.cat !== rxCat) return false;
        return !q || r.name.toLowerCase().includes(q) || r.drugClass.toLowerCase().includes(q) || r.indication.toLowerCase().includes(q);
      }),
    [rxCat, q]
  );

  const openBook = (book) => {
    setReaderBook(book);
    setReaderPage(0);
  };

  const renderBookCard = (book) => {
    const owned = ownedBookIds.includes(book.id);
    return (
      <button
        key={book.id}
        type="button"
        className="book-card"
        id={`book-card-${book.id}`}
        onClick={() => openBook(book)}
      >
        <div className="book-thumb">
          <img src={BOOK_COVERS[book.cover]} alt={book.title} />
          <span className={`book-badge ${owned ? 'pdf' : 'price'}`}>
            {owned ? 'PDF' : book.price}
          </span>
        </div>
        <span className="book-title">{book.title}</span>
        <span className="book-author">{book.author}</span>
      </button>
    );
  };

  return (
    <section aria-label="the Lab digital library and book store">
      <div className="screen-header-row anim-stagger" style={{ '--d': '0ms' }}>
        <div className="phead" style={{ marginBottom: 0 }}>
          <h1>the Lab</h1>
          <p>Notes, partner PDF books, articles &amp; bedside Rx</p>
        </div>
        <div style={{ display: 'flex', gap: 5 }}>
          <button
            type="button"
            id="btn-lab-ref-values"
            className="btn-secondary btn-sm"
            onClick={onOpenRefLabs}
            aria-label="Open lab reference values"
          >
            <Flask size={13} weight="bold" />
            <span>Labs</span>
          </button>
          <button
            type="button"
            id="btn-new-lab-note"
            className="btn-primary btn-sm"
            onClick={() => setEditingNote({ title: '', tag: 'Personal Note', body: '' })}
          >
            <Plus size={12} weight="bold" />
            <span>Note</span>
          </button>
        </div>
      </div>

      {/* Squircle Search */}
      <div className="lab-search-wrap anim-stagger" style={{ '--d': '35ms' }}>
        <MagnifyingGlass size={14} weight="bold" />
        <input
          type="search"
          className="lab-search"
          placeholder={`Search ${tab === 'books' ? 'PDFs & store books' : tab === 'notes' ? 'saved notes' : tab === 'articles' ? 'clinical articles' : 'drugs & traps'}...`}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search library"
        />
      </div>

      {/* 4-Tab Bar */}
      <div className="lab-tabs anim-stagger" style={{ '--d': '60ms' }}>
        <button
          type="button"
          id="lab-tab-books"
          className={`lab-tab ${tab === 'books' ? 'active' : ''}`}
          onClick={() => setTab('books')}
        >
          <Books size={13} weight={tab === 'books' ? 'fill' : 'regular'} />
          <span>Books</span>
        </button>
        <button
          type="button"
          id="lab-tab-notes"
          className={`lab-tab ${tab === 'notes' ? 'active' : ''}`}
          onClick={() => setTab('notes')}
        >
          <NotePencil size={13} weight={tab === 'notes' ? 'fill' : 'regular'} />
          <span>Notes</span>
        </button>
        <button
          type="button"
          id="lab-tab-articles"
          className={`lab-tab ${tab === 'articles' ? 'active' : ''}`}
          onClick={() => setTab('articles')}
        >
          <Article size={13} weight={tab === 'articles' ? 'fill' : 'regular'} />
          <span>Articles</span>
        </button>
        <button
          type="button"
          id="lab-tab-rx"
          className={`lab-tab ${tab === 'rx' ? 'active' : ''}`}
          onClick={() => setTab('rx')}
        >
          <Pill size={13} weight={tab === 'rx' ? 'fill' : 'regular'} />
          <span>Rx</span>
        </button>
      </div>

      {/* BOOKS TAB — Strictly 3 books in one row */}
      {tab === 'books' && (
        <div className="anim-stagger" style={{ '--d': '80ms' }}>
          <div className="chip-row" style={{ marginBottom: 10 }}>
            {[
              { id: 'all', label: 'All Books' },
              { id: 'owned', label: `My PDFs (${partnerBooks.length})` },
              { id: 'store', label: `Explore Store (${storeBooks.length})` },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                className={`qa-chip ${bookFilter === f.id ? 'active' : ''}`}
                onClick={() => setBookFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          {(bookFilter === 'all' || bookFilter === 'owned') && partnerBooks.length > 0 && (
            <>
              <div className="section-label" style={{ marginTop: 4 }}>My Library &amp; Partner PDFs</div>
              <div className="books-grid-3" id="books-owned-grid">
                {partnerBooks.map(renderBookCard)}
              </div>
            </>
          )}

          {(bookFilter === 'all' || bookFilter === 'store') && storeBooks.length > 0 && (
            <>
              <div className="section-label">Explore Books · Medical Store</div>
              <div className="books-grid-3" id="books-store-grid">
                {storeBooks.map(renderBookCard)}
              </div>
            </>
          )}

          <div className="author-store-banner">
            <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
              <span className="ios-icon bg-blue" style={{ width: 32, height: 32, borderRadius: 10 }}>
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

      {/* NOTES TAB */}
      {tab === 'notes' && (
        <div className="anim-stagger" style={{ '--d': '80ms' }}>
          <div className="chip-row" style={{ marginBottom: 10 }}>
            <button
              type="button"
              className={`qa-chip ${noteFilter === 'all' ? 'active' : ''}`}
              onClick={() => setNoteFilter('all')}
            >
              All ({notes.length})
            </button>
            <button
              type="button"
              className={`qa-chip ${noteFilter === 'pinned' ? 'active' : ''}`}
              onClick={() => setNoteFilter('pinned')}
            >
              Pinned ({notes.filter((n) => n.pinned).length})
            </button>
          </div>

          {filteredNotes.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 20 }}>
              <p style={{ margin: 0, fontSize: 12.5, color: 'var(--ink-muted)' }}>
                No matching notes yet. Tap <strong>+ Note</strong> above or save pearls from Practice &amp; Learn.
              </p>
            </div>
          ) : (
            filteredNotes.map((n) => (
              <div key={n.id} className="note-card" role="button" tabIndex={0} onClick={() => setEditingNote({ ...n })}>
                <div className="note-card-head">
                  <h3 className="note-card-title">{n.title}</h3>
                  <button
                    type="button"
                    className={`btn-icon ${n.pinned ? 'active' : ''}`}
                    style={{ width: 26, height: 26, minWidth: 26, padding: 0 }}
                    aria-label={n.pinned ? 'Unpin note' : 'Pin note'}
                    onClick={(e) => {
                      e.stopPropagation();
                      onTogglePinNote(n.id);
                    }}
                  >
                    <PushPin size={13} weight={n.pinned ? 'fill' : 'regular'} />
                  </button>
                </div>
                <p className="note-card-preview">{n.body}</p>
                <div className="note-card-meta">
                  <span className="chip chip-accent" style={{ height: 19, fontSize: 9.5 }}>{n.tag}</span>
                  <span>{n.source}</span>
                  <span>·</span>
                  <span>{n.updatedAt}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ARTICLES TAB */}
      {tab === 'articles' && (
        <div className="anim-stagger" style={{ '--d': '80ms' }}>
          {filteredArticles.map((art) => (
            <button
              key={art.id}
              type="button"
              className="article-card"
              onClick={() => setActiveArticle(art)}
            >
              <div className="note-card-head">
                <span className="chip chip-accent" style={{ height: 20, fontSize: 9.5 }}>{art.tag}</span>
                <span className="tabular" style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>{art.readTime}</span>
              </div>
              <h3 className="note-card-title" style={{ marginTop: 4 }}>{art.title}</h3>
              <p className="note-card-preview">{art.summary}</p>
              <div className="note-card-meta">{art.journal}</div>
            </button>
          ))}
        </div>
      )}

      {/* RX TAB */}
      {tab === 'rx' && (
        <div className="anim-stagger" style={{ '--d': '80ms' }}>
          <div className="lab-pills">
            {rxCats.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`qa-chip ${rxCat === cat ? 'active' : ''}`}
                style={{ whiteSpace: 'nowrap' }}
                onClick={() => setRxCat(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {filteredRx.map((drug) => (
            <button
              key={drug.id}
              type="button"
              className="rx-card"
              onClick={() => setActiveRx(drug)}
            >
              <div className="note-card-head">
                <h3 className="note-card-title">{drug.name}</h3>
                <span className="chip" style={{ height: 20, fontSize: 9.5 }}>{drug.drugClass}</span>
              </div>
              <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--accent)', marginBottom: 2 }}>
                {drug.dose}
              </div>
              <div className="rx-trap">{drug.boardTrap}</div>
            </button>
          ))}
        </div>
      )}

      {/* PDF Reader / Store Preview Sheet */}
      {readerBook && (() => {
        const isOwned = ownedBookIds.includes(readerBook.id);
        const page = readerBook.pagesContent[readerPage] || readerBook.pagesContent[0];
        return (
          <BottomSheet
            title={isOwned ? 'PDF Reader' : 'Medical Store Preview'}
            onClose={() => setReaderBook(null)}
          >
            <div style={{ display: 'flex', gap: 11, marginBottom: 10 }}>
              <div className="book-thumb" style={{ width: 72, flexShrink: 0, marginBottom: 0 }}>
                <img src={BOOK_COVERS[readerBook.cover]} alt={readerBook.title} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--ink)', lineHeight: 1.25 }}>
                  {readerBook.title}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-muted)', marginTop: 2 }}>
                  {readerBook.author}
                </div>
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 6 }}>
                  <span className="chip chip-accent">{readerBook.examTag}</span>
                  <span className="chip tabular">{readerBook.pages} pages</span>
                </div>
                <div style={{ fontSize: 10.5, color: 'var(--ink-muted)', marginTop: 4 }}>
                  {readerBook.publisher}
                </div>
              </div>
            </div>

            {isOwned ? (
              <>
                <div className="chip-row">
                  {readerBook.pagesContent.map((p, idx) => (
                    <button
                      key={p.heading}
                      type="button"
                      className={`qa-chip ${readerPage === idx ? 'active' : ''}`}
                      onClick={() => setReaderPage(idx)}
                    >
                      Page {idx + 1}
                    </button>
                  ))}
                </div>
                <div className="pdf-page-box">
                  <h4 className="pdf-page-heading">{page.heading}</h4>
                  <div>{page.text}</div>
                </div>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ width: '100%' }}
                  onClick={() => {
                    onSaveNote({
                      title: `${readerBook.title} — ${page.heading.replace(/^Chapter \d+ · /, '')}`,
                      tag: readerBook.examTag,
                      source: `PDF · Page ${readerPage + 1}`,
                      body: page.text,
                    });
                    showToast('Saved excerpt to the Lab → Notes');
                  }}
                >
                  <BookmarkSimple size={13} weight="bold" />
                  <span>Save Excerpt to Notes</span>
                </button>
              </>
            ) : (
              <>
                <p style={{ fontSize: 12.5, lineHeight: 1.5, color: 'var(--ink-secondary)', margin: '6px 0 10px' }}>
                  {readerBook.synopsis}
                </p>
                <div className="section-label" style={{ marginTop: 4 }}>Inside This Book</div>
                <div className="card-subtle" style={{ marginBottom: 10 }}>
                  {readerBook.toc.map((ch) => (
                    <div key={ch} style={{ fontSize: 12, fontWeight: 600, padding: '3px 0' }}>• {ch}</div>
                  ))}
                </div>
                <div className="pdf-page-box">
                  <h4 className="pdf-page-heading">{page.heading}</h4>
                  <div>{page.text}</div>
                </div>
                <button
                  type="button"
                  id={`btn-buy-book-${readerBook.id}`}
                  className="btn-primary"
                  style={{ width: '100%' }}
                  onClick={() => {
                    onBuyBook(readerBook.id);
                    setReaderPage(0);
                  }}
                >
                  Get PDF Book · {readerBook.price}
                </button>
                <p style={{ margin: '7px 0 0', fontSize: 10.5, color: 'var(--ink-muted)', textAlign: 'center' }}>
                  Demo note: unlocks instantly in My PDFs to preview the reader experience.
                </p>
              </>
            )}
          </BottomSheet>
        );
      })()}

      {/* Article Reader Sheet */}
      {activeArticle && (
        <BottomSheet title={activeArticle.tag} onClose={() => setActiveArticle(null)}>
          <h3 style={{ margin: '0 0 4px', fontSize: 15.5, fontWeight: 800, lineHeight: 1.3 }}>
            {activeArticle.title}
          </h3>
          <div style={{ fontSize: 11, color: 'var(--ink-muted)', marginBottom: 10 }}>
            {activeArticle.journal} · {activeArticle.readTime}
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
                tag: activeArticle.tag,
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

      {/* Rx Monograph Sheet */}
      {activeRx && (
        <BottomSheet title={activeRx.name} onClose={() => setActiveRx(null)}>
          <span className="chip chip-accent" style={{ marginBottom: 8 }}>{activeRx.drugClass}</span>
          <div className="section-label" style={{ marginTop: 6 }}>Acute Dosing</div>
          <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--ink)', marginBottom: 8 }}>
            {activeRx.dose}
          </div>
          <div className="section-label">Primary Indication</div>
          <p style={{ fontSize: 12.5, lineHeight: 1.5, color: 'var(--ink-secondary)', margin: '0 0 8px' }}>
            {activeRx.indication}
          </p>
          <div className="rx-trap" style={{ marginBottom: 10 }}>{activeRx.boardTrap}</div>
          <div className="section-label">Clinical Pearl</div>
          <p style={{ fontSize: 12.5, lineHeight: 1.5, color: 'var(--ink-secondary)', margin: '0 0 12px' }}>
            {activeRx.pearls}
          </p>
          <button
            type="button"
            className="btn-primary"
            style={{ width: '100%' }}
            onClick={() => {
              onSaveNote({
                title: `${activeRx.name} (${activeRx.drugClass})`,
                tag: 'Rx · Formulary',
                source: 'the Lab · Rx',
                body: `Dose: ${activeRx.dose}\nIndication: ${activeRx.indication}\nTrap: ${activeRx.boardTrap}\nPearl: ${activeRx.pearls}`,
              });
              setActiveRx(null);
              showToast('Rx monograph saved to Notes');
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
            <input
              type="text"
              className="field-input"
              placeholder="Tag (e.g. CVS · High-Yield)"
              value={editingNote.tag}
              onChange={(e) => setEditingNote((prev) => ({ ...prev, tag: e.target.value }))}
            />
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
                  showToast(editingNote.id ? 'Note updated' : 'Note saved to the Lab');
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
            Soon, verified fellows and residents can publish their own PDF handbooks, ECG atlases, and high-yield notes directly inside <strong>the Lab</strong>.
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
