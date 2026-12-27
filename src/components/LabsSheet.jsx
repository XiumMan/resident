import { useMemo, useState } from 'react';
import { MagnifyingGlass } from '@phosphor-icons/react';
import { LABS } from '../data/exams.js';

export function LabsSheet({ labUnit, onChangeUnit }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const categories = useMemo(() => ['All', ...new Set(LABS.map((l) => l.cat))], []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return LABS.filter((item) => {
      const matchCat = category === 'All' || item.cat === category;
      const matchText = !q || item.name.toLowerCase().includes(q) || item.cat.toLowerCase().includes(q);
      return matchCat && matchText;
    });
  }, [search, category]);

  return (
    <div>
      <div className="seg-switch" style={{ marginBottom: 12 }}>
        <button
          type="button"
          className={`seg-btn ${labUnit === 'conv' ? 'active' : ''}`}
          onClick={() => onChangeUnit('conv')}
        >
          Conventional
        </button>
        <button
          type="button"
          className={`seg-btn ${labUnit === 'si' ? 'active' : ''}`}
          onClick={() => onChangeUnit('si')}
        >
          SI Units
        </button>
      </div>

      <div className="lab-search-wrap">
        <MagnifyingGlass size={15} weight="bold" />
        <input
          type="search"
          className="lab-search"
          placeholder="Search Na+, K+, Troponin, TSH..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search reference lab values"
        />
      </div>

      <div className="lab-pills">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`chapter-pill ${category === cat ? 'active' : ''}`}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--ink-muted)', padding: '20px 0' }}>
          No lab values matching &ldquo;{search}&rdquo;.
        </p>
      ) : (
        filtered.map((item) => (
          <div key={item.name} className="lab-row">
            <div>
              <div style={{ fontWeight: 600 }}>{item.name}</div>
              <div style={{ fontSize: 11, color: 'var(--ink-muted)' }}>{item.cat}</div>
            </div>
            <span className="lab-val">{labUnit === 'si' ? item.si : item.conv}</span>
          </div>
        ))
      )}
    </div>
  );
}
