// the Resident — Mobile-First Interactive Prototype Logic

(() => {
  const DATA = window.OSLER_DATA;

  const state = {
    activeTab: 'today',
    track: 'fcps1',
    theme: 'daylight',
    offlineMode: false,
    stemSize: 16,
    serifMode: false,

    // Practice state
    currentQIndex: 0,
    highlightMode: false,
    highlights: {}, // { qId: Set<number> }
    selected: {},   // { qId: 'A'..'E' }
    struck: {},     // { qId: Set<'A'..'E'> }
    confidence: {}, // { qId: 'guess' | '50-50' | 'sure' }
    submitted: {},  // { qId: boolean }
    flagged: {},    // { qId: boolean }
    activeQaChip: {}, // { qId: chipId }
    savedPearls: {},  // { qId: boolean }
    votedComments: {}, // { commentId: boolean }
    extraComments: {}, // { qId: Array }
    qElapsedSec: 0,

    // Today Rapid Recall Deck
    recallCards: [
      {
        id: 'rc1',
        q: 'Inferior STEMI + BP 82/54 + clear lungs: what is the #1 drug to avoid?',
        a: 'Nitrates (GTN), loop diuretics, and morphine. Give IV isotonic saline bolus to restore RV preload.',
        tag: 'CVS · High-Yield',
      },
      {
        id: 'rc2',
        q: 'Type 1 (Distal) vs Type 2 (Proximal) RTA: urine pH threshold?',
        a: 'Type 1 stays > 5.5 even in acidemia (+ CaPO4 stones, Sjögren). Type 2 drops < 5.5 at steady state.',
        tag: 'Renal · Physiology',
      },
      {
        id: 'rc3',
        q: 'Day 7 heparin exposure + >50% platelet drop + new DVT: next step?',
        a: 'Stop ALL heparin products (including flushes) and start argatroban or bivalirudin immediately.',
        tag: 'Heme · Pharmacology',
      },
    ],
    recallIndex: 0,
    recallFlipped: false,

    // Learn state
    activeChapterId: 'ch2',
    videoPlaying: false,
    videoTimeSec: 134,
    videoSpeed: 1.25,
    trimSilences: true,
    audioOnly: false,
    buzzMode: false,
    inlineCheckPicked: null,

    // Mocks state
    mockView: 'forensics', // 'forensics' | 'sim' | 'sim-result'
    mockIndex: 0,
    mockAnswers: {},
    mockFlagged: {},
    mockChanges: 0,
    mockChangedFromCorrect: 0,
    mockInitialAnswer: {},
    mockEndTimeMs: null,
    mockNavOpen: false,

    // Labs sheet
    labUnit: 'conv', // 'conv' | 'si'
    labCategory: 'All',
    labSearch: '',

    // Mastery state
    selectedHmCell: 'Physiology-Renal',

    // Media Viewer
    viewerMedia: null,
    viewerZoom: 1,
    viewerRotate: 0,
    viewerFindings: false,
  };

  // Seed default subtle clinical highlights so doctors see active highlighting right away
  DATA.questions.forEach((q) => {
    state.highlights[q.id] = new Set(q.defaultHighlights || []);
    state.struck[q.id] = new Set();
    state.extraComments[q.id] = [];
  });

  // DOM refs
  const appBody = document.getElementById('app-body');
  const bottomNav = document.getElementById('bottom-nav');
  const statusBar = document.getElementById('status-bar');
  const statusOfflinePill = document.getElementById('status-offline-pill');
  const statusTime = document.getElementById('status-time');

  const sheetBackdrop = document.getElementById('sheet-backdrop');
  const sheetPanel = document.getElementById('sheet-panel');
  const sheetTitle = document.getElementById('sheet-title');
  const sheetBody = document.getElementById('sheet-body');
  const btnCloseSheet = document.getElementById('btn-close-sheet');

  const viewerOverlay = document.getElementById('viewer-overlay');
  const viewerTitle = document.getElementById('viewer-title');
  const viewerStage = document.getElementById('viewer-stage');
  const btnCloseViewer = document.getElementById('btn-close-viewer');
  const btnZoomCycle = document.getElementById('btn-zoom-cycle');
  const btnRotateMedia = document.getElementById('btn-rotate-media');
  const btnToggleFindings = document.getElementById('btn-toggle-findings');

  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2200);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatMMSS(sec) {
    const clamped = Math.max(0, Math.floor(sec));
    const m = Math.floor(clamped / 60);
    const s = clamped % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function currentQuestion() {
    return DATA.questions[state.currentQIndex];
  }

  function updateClock() {
    const d = new Date();
    statusTime.textContent = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }
  updateClock();
  setInterval(updateClock, 30000);

  // Practice / Video / Mock live timers
  setInterval(() => {
    if (state.activeTab === 'practice' && !state.submitted[currentQuestion().id]) {
      state.qElapsedSec += 1;
      const el = document.getElementById('practice-timer');
      if (el) el.textContent = formatMMSS(state.qElapsedSec);
    }

    if (state.activeTab === 'learn' && state.videoPlaying) {
      const inc = state.videoSpeed * (state.trimSilences ? 1.15 : 1);
      state.videoTimeSec = Math.min(DATA.lecture.totalSeconds, state.videoTimeSec + inc);
      if (state.videoTimeSec >= DATA.lecture.totalSeconds) {
        state.videoPlaying = false;
      }
      const timeEl = document.getElementById('video-time-label');
      const fillEl = document.getElementById('video-progress-fill');
      if (timeEl) timeEl.textContent = `${formatMMSS(state.videoTimeSec)} / ${formatMMSS(DATA.lecture.totalSeconds)}`;
      if (fillEl) fillEl.style.width = `${(state.videoTimeSec / DATA.lecture.totalSeconds) * 100}%`;

      // Sync active chapter automatically
      let matched = DATA.lecture.chapters[0].id;
      for (const ch of DATA.lecture.chapters) {
        if (state.videoTimeSec >= ch.time) matched = ch.id;
      }
      if (matched !== state.activeChapterId) {
        state.activeChapterId = matched;
        renderLearnActiveChapterHighlight();
      }
    }

    if (state.activeTab === 'mocks' && state.mockView === 'sim' && state.mockEndTimeMs) {
      const remaining = Math.max(0, Math.round((state.mockEndTimeMs - Date.now()) / 1000));
      const el = document.getElementById('mock-timer');
      if (el) el.textContent = formatMMSS(remaining);
      if (remaining === 0) {
        finishMockSimulation();
      }
    }
  }, 1000);

  // Theme & Track Sync
  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelectorAll('#stage-theme-selector .stage-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.themeChoice === theme);
    });
  }

  function applyTrack(trackId) {
    state.track = trackId;
    document.querySelectorAll('#track-selector .stage-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.track === trackId);
    });
    render();
  }

  function setOfflineMode(on) {
    state.offlineMode = on;
    const sw = document.getElementById('btn-offline-sim');
    sw.classList.toggle('on', on);
    sw.setAttribute('aria-checked', String(on));
    statusOfflinePill.hidden = !on;
    showToast(on ? 'Offline ward mode — reading local cache' : 'Back online — silent sync ready');
    if (state.activeTab === 'today') render();
  }

  function switchTab(tab) {
    state.activeTab = tab;
    if (tab !== 'learn') state.videoPlaying = false;
    closeSheet();
    document.querySelectorAll('.bottom-nav .nav-item').forEach((btn) => {
      const isActive = btn.dataset.tab === tab;
      btn.classList.toggle('active', isActive);
      if (isActive) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
    render();
  }

  // Generate crisp multi-lead ECG SVG (II, III > II, aVF, V4R)
  function buildEcgSvg(withFindings) {
    const isNight = state.theme === 'night';
    const bg = isNight ? '#101A2B' : '#FFF8F3';
    const gridMinor = isNight ? 'rgba(42,209,192,0.10)' : 'rgba(220,38,38,0.11)';
    const gridMajor = isNight ? 'rgba(42,209,192,0.22)' : 'rgba(220,38,38,0.22)';
    const ink = isNight ? '#E2E8F0' : '#0F172A';
    const labelColor = isNight ? '#94A3B8' : '#334155';

    // Helper for ST-elevated complex path along baseline y
    const steBeat = (x, y, amp) => {
      const h = amp;
      return `L ${x} ${y} Q ${x + 7} ${y - 7} ${x + 14} ${y} L ${x + 21} ${y} L ${x + 25} ${y + 6} L ${x + 31} ${y - 34} L ${x + 36} ${y - h} Q ${x + 48} ${y - h - 10} ${x + 62} ${y - 3} L ${x + 74} ${y}`;
    };

    const leadII = `M 10 42 ${steBeat(24, 42, 10)} ${steBeat(108, 42, 10)} ${steBeat(192, 42, 10)} ${steBeat(276, 42, 10)} L 388 42`;
    const leadIII = `M 10 92 ${steBeat(24, 92, 19)} ${steBeat(108, 92, 19)} ${steBeat(192, 92, 19)} ${steBeat(276, 92, 19)} L 388 92`;
    const leadaVF = `M 10 142 ${steBeat(24, 142, 14)} ${steBeat(108, 142, 14)} ${steBeat(192, 142, 14)} ${steBeat(276, 142, 14)} L 388 142`;
    const leadV4R = `M 10 192 ${steBeat(24, 192, 16)} ${steBeat(108, 192, 16)} ${steBeat(192, 192, 16)} ${steBeat(276, 192, 16)} L 388 192`;

    const findingsOverlay = withFindings
      ? `
        <g>
          <rect x="52" y="62" width="38" height="32" rx="6" fill="rgba(245,158,11,0.20)" stroke="#F59E0B" stroke-width="2"/>
          <rect x="136" y="164" width="38" height="30" rx="6" fill="rgba(42,209,192,0.22)" stroke="#2AD1C0" stroke-width="2"/>
          <rect x="102" y="59" width="132" height="20" rx="5" fill="rgba(15,23,42,0.88)"/>
          <text x="168" y="73" fill="#FBBF24" font-size="10" font-weight="700" text-anchor="middle">STE III &gt; II (RCA)</text>
          <rect x="184" y="161" width="138" height="20" rx="5" fill="rgba(15,23,42,0.88)"/>
          <text x="253" y="175" fill="#2AD1C0" font-size="10" font-weight="700" text-anchor="middle">V4R +4mm: RV Infarct</text>
        </g>`
      : '';

    return `
      <svg viewBox="0 0 400 220" width="100%" role="img" aria-label="12-lead ECG showing ST elevation in leads II, III greater than II, aVF, and right-sided lead V4R" style="display:block;background:${bg};border-radius:6px;">
        <defs>
          <pattern id="ecgSmall" width="8" height="8" patternUnits="userSpaceOnUse">
            <path d="M 8 0 L 0 0 0 8" fill="none" stroke="${gridMinor}" stroke-width="0.6"/>
          </pattern>
          <pattern id="ecgBig" width="40" height="40" patternUnits="userSpaceOnUse">
            <rect width="40" height="40" fill="url(#ecgSmall)"/>
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="${gridMajor}" stroke-width="1"/>
          </pattern>
        </defs>
        <rect width="400" height="220" fill="url(#ecgBig)"/>
        <g font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="${labelColor}">
          <text x="10" y="18">II</text>
          <text x="10" y="68">III</text>
          <text x="10" y="118">aVF</text>
          <text x="10" y="168">V4R</text>
          <text x="388" y="212" text-anchor="end" font-size="9">25mm/s · 10mm/mV · HR 56</text>
        </g>
        <g fill="none" stroke="${ink}" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">
          <path d="${leadII}"/>
          <path d="${leadIII}"/>
          <path d="${leadaVF}"/>
          <path d="${leadV4R}"/>
        </g>
        ${findingsOverlay}
      </svg>
    `;
  }

  // CXR Findings Overlay SVG matching cxr-case.png (1152x864 => 4:3)
  function buildCxrFindingsSvg() {
    return `
      <svg class="findings-svg-overlay" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet">
        <!-- Hyperlucent left hemithorax (patient's left = viewer's right) -->
        <ellipse cx="272" cy="140" rx="54" ry="72" fill="rgba(245,158,11,0.14)" stroke="#FBBF24" stroke-width="2" stroke-dasharray="6 4"/>
        <!-- Collapsed lung visceral pleural border -->
        <path d="M 228 96 Q 238 140 232 184" fill="none" stroke="#2AD1C0" stroke-width="2.5"/>
        <!-- Tracheal shift indicator -->
        <line x1="196" y1="36" x2="196" y2="96" stroke="rgba(248,113,113,0.75)" stroke-width="1.5" stroke-dasharray="4 3"/>
        <path d="M 196 58 L 210 58" stroke="#F87171" stroke-width="2"/>
        <polygon points="210,54 217,58 210,62" fill="#F87171"/>
        <!-- Labels -->
        <rect x="242" y="18" width="144" height="22" rx="6" fill="rgba(11,17,32,0.88)"/>
        <text x="314" y="33" fill="#FBBF24" font-size="10" font-weight="700" text-anchor="middle">Absent lung markings (L)</text>
        <rect x="12" y="42" width="152" height="22" rx="6" fill="rgba(11,17,32,0.88)"/>
        <text x="88" y="57" fill="#F87171" font-size="10" font-weight="700" text-anchor="middle">Tracheal midline marker</text>
        <rect x="234" y="232" width="152" height="22" rx="6" fill="rgba(11,17,32,0.88)"/>
        <text x="310" y="247" fill="#2AD1C0" font-size="10" font-weight="700" text-anchor="middle">Visceral pleural edge</text>
      </svg>
    `;
  }

  // =========================================
  // BOTTOM SHEETS
  // =========================================
  function openSheet(title, html, sizeClass = '') {
    sheetTitle.textContent = title;
    sheetBody.innerHTML = html;
    sheetPanel.className = `sheet-panel ${sizeClass}`.trim();
    sheetBackdrop.classList.remove('hidden');
  }

  function closeSheet() {
    sheetBackdrop.classList.add('hidden');
  }

  btnCloseSheet.addEventListener('click', closeSheet);
  sheetBackdrop.addEventListener('click', (e) => {
    if (e.target === sheetBackdrop) closeSheet();
  });

  function openLabsSheet() {
    const cats = ['All', ...new Set(DATA.labs.map((l) => l.cat))];
    const renderLabList = () => {
      const q = state.labSearch.trim().toLowerCase();
      const filtered = DATA.labs.filter((item) => {
        const matchCat = state.labCategory === 'All' || item.cat === state.labCategory;
        const matchText = !q || item.name.toLowerCase().includes(q) || item.cat.toLowerCase().includes(q);
        return matchCat && matchText;
      });
      const listEl = document.getElementById('lab-list-container');
      if (!listEl) return;
      if (filtered.length === 0) {
        listEl.innerHTML = `<p style="font-size:13px;color:var(--ink-muted);text-align:center;padding:24px 0;">No lab values matching "${escapeHtml(state.labSearch)}".</p>`;
        return;
      }
      listEl.innerHTML = filtered.map((l) => `
        <div class="lab-row">
          <div>
            <div style="font-weight:600;color:var(--ink);">${escapeHtml(l.name)}</div>
            <div style="font-size:11px;color:var(--ink-muted);">${escapeHtml(l.cat)}</div>
          </div>
          <span class="lab-val">${escapeHtml(state.labUnit === 'si' ? l.si : l.conv)}</span>
        </div>
      `).join('');
    };

    const html = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
        <span style="font-size:12px;font-weight:600;color:var(--ink-muted);">Unit System</span>
        <div style="display:flex;gap:4px;background:var(--surface-subtle);padding:3px;border-radius:10px;border:1px solid var(--border);">
          <button id="btn-unit-conv" type="button" style="padding:5px 10px;border-radius:7px;font-size:12px;font-weight:700;background:${state.labUnit === 'conv' ? 'var(--surface)' : 'transparent'};color:${state.labUnit === 'conv' ? 'var(--accent)' : 'var(--ink-muted)'};">Conventional</button>
          <button id="btn-unit-si" type="button" style="padding:5px 10px;border-radius:7px;font-size:12px;font-weight:700;background:${state.labUnit === 'si' ? 'var(--surface)' : 'transparent'};color:${state.labUnit === 'si' ? 'var(--accent)' : 'var(--ink-muted)'};">SI Units</button>
        </div>
      </div>
      <input class="lab-search" id="lab-search-input" type="search" placeholder="Search Na, K+, Troponin, TSH..." value="${escapeHtml(state.labSearch)}" aria-label="Search reference lab values">
      <div class="lab-pills" id="lab-cat-pills">
        ${cats.map((c) => `
          <button type="button" class="chapter-pill ${state.labCategory === c ? 'active' : ''}" data-lab-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>
        `).join('')}
      </div>
      <div id="lab-list-container"></div>
    `;
    openSheet('Reference Lab Values', html, 'tall');
    renderLabList();

    document.getElementById('lab-search-input').addEventListener('input', (e) => {
      state.labSearch = e.target.value;
      renderLabList();
    });
    document.getElementById('btn-unit-conv').addEventListener('click', () => {
      state.labUnit = 'conv';
      openLabsSheet();
    });
    document.getElementById('btn-unit-si').addEventListener('click', () => {
      state.labUnit = 'si';
      openLabsSheet();
    });
    document.querySelectorAll('#lab-cat-pills [data-lab-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.labCategory = btn.dataset.labCat;
        openLabsSheet();
      });
    });
  }

  function openReaderPrefsSheet() {
    const html = `
      <div class="section-label" style="margin-top:0;">Text Size (Clinical Stem)</div>
      <div style="display:flex;align-items:center;gap:12px;">
        <span style="font-size:13px;font-weight:700;">A</span>
        <input id="font-size-slider" type="range" min="14" max="22" step="1" value="${state.stemSize}" style="flex:1;accent-color:var(--accent);" aria-label="Stem font size">
        <span style="font-size:19px;font-weight:700;">A</span>
        <span class="mono" id="font-size-readout" style="font-size:12px;width:36px;text-align:right;">${state.stemSize}px</span>
      </div>
      <div class="section-label">Typography</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <button type="button" class="theme-opt ${!state.serifMode ? 'active' : ''}" id="btn-font-sans">
          <span style="font-family:var(--font-ui);font-size:15px;">Clean Sans</span>
          <span style="font-size:11px;color:var(--ink-muted);">Plus Jakarta</span>
        </button>
        <button type="button" class="theme-opt ${state.serifMode ? 'active' : ''}" id="btn-font-serif">
          <span style="font-family:var(--font-serif);font-size:15px;">Editorial Serif</span>
          <span style="font-size:11px;color:var(--ink-muted);">Literata</span>
        </button>
      </div>
      <div class="section-label">Reading Theme</div>
      <div class="theme-row">
        <button type="button" class="theme-opt ${state.theme === 'daylight' ? 'active' : ''}" data-sheet-theme="daylight">
          <span class="swatch" style="background:#F8FAFC;"></span>
          <span>Daylight</span>
        </button>
        <button type="button" class="theme-opt ${state.theme === 'paper' ? 'active' : ''}" data-sheet-theme="paper">
          <span class="swatch" style="background:#FAF6EF;"></span>
          <span>Paper</span>
        </button>
        <button type="button" class="theme-opt ${state.theme === 'night' ? 'active' : ''}" data-sheet-theme="night">
          <span class="swatch" style="background:#0B1120;"></span>
          <span>Night Call</span>
        </button>
      </div>
    `;
    openSheet('Reader & Display', html, 'compact');

    document.getElementById('font-size-slider').addEventListener('input', (e) => {
      state.stemSize = Number(e.target.value);
      document.documentElement.style.setProperty('--stem-size', `${state.stemSize}px`);
      document.getElementById('font-size-readout').textContent = `${state.stemSize}px`;
    });
    document.getElementById('btn-font-sans').addEventListener('click', () => {
      state.serifMode = false;
      document.documentElement.style.setProperty('--stem-font', 'var(--font-ui)');
      openReaderPrefsSheet();
    });
    document.getElementById('btn-font-serif').addEventListener('click', () => {
      state.serifMode = true;
      document.documentElement.style.setProperty('--stem-font', 'var(--font-serif)');
      openReaderPrefsSheet();
    });
    document.querySelectorAll('[data-sheet-theme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyTheme(btn.dataset.sheetTheme);
        if (state.activeTab === 'practice' && currentQuestion().media?.type === 'ecg') render();
        openReaderPrefsSheet();
      });
    });
  }

  function openPeekStemSheet(q) {
    const html = `
      <div class="vitals-grid" style="margin-bottom:12px;">
        ${q.vitals.map((v) => `
          <div class="vital-cell">
            <div class="vital-label">${escapeHtml(v.label)}</div>
            <div class="vital-val ${v.abnormal ? 'abnormal' : ''}">${escapeHtml(v.value)}</div>
          </div>
        `).join('')}
      </div>
      <p style="font-family:var(--stem-font);font-size:15px;line-height:1.55;margin:0 0 12px;color:var(--ink);">
        ${q.stemClauses.map((c, idx) => state.highlights[q.id]?.has(idx) ? `<mark style="background:var(--highlight-bg);color:var(--highlight-ink);border-radius:3px;padding:0 2px;">${escapeHtml(c)}</mark>` : escapeHtml(c)).join('')}
      </p>
      <p style="font-size:14px;font-weight:700;color:var(--accent);margin:0;">${escapeHtml(q.leadIn)}</p>
    `;
    openSheet('Patient Vignette (Quick Peek)', html, 'compact');
  }

  function openConceptDrawer(q) {
    const ch = DATA.lecture.chapters.find((c) => c.id === q.linkedChapter.chapterId) || DATA.lecture.chapters[1];
    const html = `
      <div style="position:relative;border-radius:12px;overflow:hidden;border:1px solid var(--border);margin-bottom:12px;">
        <img src="${DATA.lecture.thumbnail}" alt="${escapeHtml(DATA.lecture.title)}" style="display:block;width:100%;aspect-ratio:16/9;object-fit:cover;">
        <div style="position:absolute;inset:0;background:linear-gradient(to top,rgba(11,17,32,0.85),transparent 55%);display:flex;align-items:flex-end;justify-content:space-between;padding:10px 12px;color:#F8FAFC;">
          <div>
            <div style="font-size:10px;font-weight:700;color:#2AD1C0;text-transform:uppercase;">Synced Chapter · ${escapeHtml(ch.label)}</div>
            <div style="font-size:13px;font-weight:700;">${escapeHtml(ch.title)}</div>
          </div>
        </div>
      </div>
      <p class="note-prose" style="margin-bottom:14px;">${ch.html}</p>
      <button type="button" class="btn-primary" id="btn-jump-full-lecture" style="width:100%;">
        Open Full Video at ${escapeHtml(ch.label)} →
      </button>
    `;
    openSheet(q.linkedChapter.title, html);
    document.getElementById('btn-jump-full-lecture').addEventListener('click', () => {
      state.activeChapterId = ch.id;
      state.videoTimeSec = ch.time;
      state.videoPlaying = true;
      closeSheet();
      switchTab('learn');
    });
  }

  function openGlossarySheet(termKey) {
    const entry = DATA.glossary[termKey];
    if (!entry) return;
    openSheet(entry.title, `<p style="font-size:14.5px;line-height:1.6;margin:0;color:var(--ink-secondary);">${escapeHtml(entry.body)}</p>`, 'compact');
  }

  // =========================================
  // FULL-SCREEN CLINICAL MEDIA VIEWER
  // =========================================
  function openMediaViewer(media) {
    state.viewerMedia = media;
    state.viewerZoom = 1;
    state.viewerRotate = 0;
    state.viewerFindings = false;
    viewerTitle.textContent = media.title;
    renderViewer();
    viewerOverlay.classList.remove('hidden');
  }

  function renderViewer() {
    const m = state.viewerMedia;
    if (!m) return;
    btnZoomCycle.textContent = `Zoom ${state.viewerZoom}×`;
    btnZoomCycle.classList.toggle('active', state.viewerZoom > 1);
    btnRotateMedia.classList.toggle('active', state.viewerRotate !== 0);
    btnToggleFindings.classList.toggle('active', state.viewerFindings);

    if (m.type === 'ecg') {
      viewerStage.innerHTML = buildEcgSvg(state.viewerFindings);
    } else {
      viewerStage.innerHTML = `
        <div style="position:relative;display:inline-block;max-width:100%;">
          <img src="${m.src}" alt="${escapeHtml(m.title)}" style="display:block;width:100%;max-height:560px;object-fit:contain;">
          ${state.viewerFindings ? buildCxrFindingsSvg() : ''}
        </div>
      `;
    }
    viewerStage.style.transform = `scale(${state.viewerZoom}) rotate(${state.viewerRotate}deg)`;
  }

  btnCloseViewer.addEventListener('click', () => viewerOverlay.classList.add('hidden'));
  btnZoomCycle.addEventListener('click', () => {
    state.viewerZoom = state.viewerZoom === 1 ? 2 : state.viewerZoom === 2 ? 3 : 1;
    renderViewer();
  });
  btnRotateMedia.addEventListener('click', () => {
    state.viewerRotate = state.viewerRotate === 0 ? 90 : 0;
    renderViewer();
  });
  btnToggleFindings.addEventListener('click', () => {
    state.viewerFindings = !state.viewerFindings;
    renderViewer();
  });

  // =========================================
  // RENDER: TAB 1 — TODAY
  // =========================================
  function renderToday() {
    const track = DATA.tracks[state.track];
    const answeredCount = Object.keys(state.submitted).filter((k) => state.submitted[k]).length;
    const blockPct = Math.round(((Math.max(1, answeredCount)) / DATA.questions.length) * 100);
    const card = state.recallCards[state.recallIndex % state.recallCards.length];

    const blindSpotWrong = DATA.questions.filter((q) => state.submitted[q.id] && state.confidence[q.id] === 'sure' && !q.options.find((o) => o.id === state.selected[q.id])?.isCorrect);
    const alertCount = 2 + blindSpotWrong.length;

    appBody.innerHTML = `
      <div class="view-pad">
        <div class="brand-row">
          <div class="brand-mark">
            <svg class="res-logo brand-logo" viewBox="0 0 128 128" aria-hidden="true"><defs><linearGradient id="lgApp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2F5BFF"/><stop offset="0.55" stop-color="#1FA2FF"/><stop offset="1" stop-color="#00D9A3"/></linearGradient></defs><rect width="128" height="128" rx="34" fill="url(#lgApp)"/><path d="M42 96 V32 H66 A18 18 0 0 1 66 68 H42" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M58 68 H70 L76 56 L85 94 L91 80 H98" fill="none" stroke="#FFD23F" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="100" cy="80" r="7" fill="#FFD23F"/></svg>
            <div>
              <div class="wordmark wordmark-sm"><span class="wordmark-the">the</span><span class="wordmark-name">Resident</span></div>
            </div>
          </div>
          <span class="chip chip-accent tabular">${escapeHtml(track.examDateLabel)}</span>
        </div>

        ${state.offlineMode ? `
          <div class="offline-banner">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <line x1="1" y1="1" x2="23" y2="23"/>
              <path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"/>
              <path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"/>
              <path d="M10.71 5.05A16 16 0 0 1 22.58 9"/>
              <path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88"/>
              <circle cx="12" cy="20" r="1"/>
            </svg>
            <span>Hospital Dead-Zone · Serving 5 cached cases &amp; labs offline</span>
          </div>
        ` : ''}

        <div class="card hero-card">
          <div class="hero-eyebrow">${escapeHtml(track.label)} · ${escapeHtml(track.subtitle)}</div>
          <h2 class="hero-title">I have a few minutes…</h2>
          <p class="hero-sub">Skip filter menus. Jump straight into an adaptive session.</p>
          <div class="triage-grid">
            <button type="button" class="triage-btn" id="btn-triage-5">
              <span class="triage-time">5 min</span>
              <span class="triage-desc">ECG + 2 Rapid Recall cards</span>
            </button>
            <button type="button" class="triage-btn" id="btn-triage-15">
              <span class="triage-time">15 min</span>
              <span class="triage-desc">5 mixed high-yield cases</span>
            </button>
            <button type="button" class="triage-btn" id="btn-triage-30">
              <span class="triage-time">30 min</span>
              <span class="triage-desc">Timed mock simulation</span>
            </button>
          </div>
        </div>

        <div class="section-label">Continue On-Call Block</div>
        <div class="card">
          <div class="resume-meta">
            <span><strong>CVS &amp; Acute Care</strong> · Tutor Mode</span>
            <span class="mono">${answeredCount}/${DATA.questions.length} done</span>
          </div>
          <div style="font-size:15px;font-weight:700;color:var(--ink);">Inferior STEMI, Pneumothorax &amp; Shock</div>
          <div class="progress-track"><div class="progress-fill" style="width:${blockPct}%"></div></div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <div class="pack-row" style="font-size:12px;color:var(--ink-muted);">
              <span class="pack-dot ${state.offlineMode ? 'offline' : ''}"></span>
              <span>${state.offlineMode ? 'Offline ready' : 'Morning Wi-Fi pack ready'}</span>
            </div>
            <button type="button" class="btn-primary" id="btn-resume-block" style="min-height:42px;padding:0 16px;font-size:14px;">Resume →</button>
          </div>
        </div>

        <div class="section-label">Rapid Recall Deck (${state.recallCards.length} Due)</div>
        <div class="flashcard-shell" id="recall-card">
          <div>
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <span class="chip chip-accent" style="font-size:11px;">${escapeHtml(card.tag)}</span>
              <span class="mono" style="font-size:11px;color:var(--ink-muted);">${(state.recallIndex % state.recallCards.length) + 1}/${state.recallCards.length}</span>
            </div>
            <p class="flashcard-q">${escapeHtml(card.q)}</p>
            ${state.recallFlipped ? `<div class="flashcard-a">${escapeHtml(card.a)}</div>` : ''}
          </div>
          ${state.recallFlipped ? `
            <div class="srs-actions">
              <button type="button" class="srs-btn again" data-srs="again">Again<span>&lt;10m</span></button>
              <button type="button" class="srs-btn good" data-srs="good">Good<span>1d</span></button>
              <button type="button" class="srs-btn easy" data-srs="easy">Easy<span>4d</span></button>
            </div>
          ` : `
            <button type="button" class="btn-secondary" id="btn-flip-card" style="width:100%;">Tap to Reveal Answer</button>
          `}
        </div>

        <div class="section-label">Dangerous Blind Spots</div>
        <button type="button" class="alert-row" id="btn-open-blindspot">
          <div>
            <div class="alert-row-title">${alertCount} “Confident + Wrong” Concepts</div>
            <div class="alert-row-sub">You selected Sure before missing RV Infarction preload rules &amp; Renal RTA acid-base traps. Tap to remediate.</div>
          </div>
          <span style="color:var(--danger);font-weight:700;font-size:18px;">→</span>
        </button>
      </div>
    `;

    document.getElementById('btn-triage-5').addEventListener('click', () => {
      state.currentQIndex = 0;
      switchTab('practice');
    });
    document.getElementById('btn-triage-15').addEventListener('click', () => {
      state.currentQIndex = 0;
      switchTab('practice');
    });
    document.getElementById('btn-triage-30').addEventListener('click', () => {
      startMockSimulation();
      switchTab('mocks');
    });
    document.getElementById('btn-resume-block').addEventListener('click', () => switchTab('practice'));
    document.getElementById('btn-open-blindspot').addEventListener('click', () => {
      state.currentQIndex = blindSpotWrong[0] ? DATA.questions.findIndex((q) => q.id === blindSpotWrong[0].id) : 0;
      switchTab('practice');
    });

    const flipBtn = document.getElementById('btn-flip-card');
    if (flipBtn) {
      flipBtn.addEventListener('click', () => {
        state.recallFlipped = true;
        renderToday();
      });
    }
    document.querySelectorAll('[data-srs]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rating = btn.dataset.srs;
        showToast(rating === 'again' ? 'Re-queued in 10 min' : rating === 'good' ? 'Scheduled for tomorrow' : 'Scheduled in 4 days');
        state.recallIndex = (state.recallIndex + 1) % state.recallCards.length;
        state.recallFlipped = false;
        renderToday();
      });
    });
  }

  // =========================================
  // RENDER: TAB 2 — PRACTICE (Q-Bank + Remediation)
  // =========================================
  function renderPractice() {
    const q = currentQuestion();
    const isSubmitted = !!state.submitted[q.id];
    const pickedId = state.selected[q.id];
    const pickedOpt = q.options.find((o) => o.id === pickedId);
    const correctOpt = q.options.find((o) => o.isCorrect);
    const isCorrect = !!pickedOpt?.isCorrect;
    const isFlagged = !!state.flagged[q.id];
    const conf = state.confidence[q.id] || '50-50';
    const isSaved = !!state.savedPearls[q.id];

    const mediaHtml = q.media ? `
      <div class="media-card">
        <button type="button" class="media-preview-btn" id="btn-expand-media" aria-label="Expand ${escapeHtml(q.media.title)}">
          ${q.media.type === 'ecg'
            ? `<div class="ecg-preview-wrap">${buildEcgSvg(false)}</div>`
            : `<img src="${q.media.src}" alt="${escapeHtml(q.media.title)}">`
          }
          <div class="media-caption-bar">
            <span>${escapeHtml(q.media.title)}</span>
            <span class="media-expand-tag">Zoom · Rotate →</span>
          </div>
        </button>
      </div>
    ` : '';

    const stemHtml = q.stemClauses.map((clause, idx) => {
      const hl = state.highlights[q.id]?.has(idx);
      return `<span class="stem-clause ${hl ? 'highlighted' : ''}" data-clause-idx="${idx}">${escapeHtml(clause)}</span>`;
    }).join('');

    const optionsHtml = q.options.map((opt) => {
      const isPicked = pickedId === opt.id;
      const isStruck = state.struck[q.id]?.has(opt.id);
      let cls = 'option-row';
      if (isSubmitted) {
        if (opt.isCorrect) cls += ' correct';
        else if (isPicked && !opt.isCorrect) cls += ' wrong';
      } else {
        if (isPicked) cls += ' selected';
        if (isStruck) cls += ' struck';
      }

      return `
        <div class="${cls}" data-opt-row="${opt.id}">
          <button type="button" class="option-main" data-pick-opt="${opt.id}" ${isSubmitted ? 'disabled' : ''} aria-pressed="${isPicked}">
            <span class="option-letter">${opt.id}</span>
            <span class="option-content">
              <span class="option-text">${escapeHtml(opt.text)}</span>
              ${isSubmitted ? `
                <span class="peer-bar-wrap">
                  <span class="peer-bar"><span class="peer-bar-fill" style="width:${opt.peerPct}%"></span></span>
                  <span class="peer-pct">${opt.peerPct}% chose ${opt.id}</span>
                </span>
              ` : ''}
            </span>
          </button>
          ${!isSubmitted ? `
            <button type="button" class="strike-btn ${isStruck ? 'active' : ''}" data-strike-opt="${opt.id}" aria-label="Strike out option ${opt.id}" title="Strike out">
              <span style="text-decoration:line-through;">S</span>
            </button>
          ` : ''}
        </div>
      `;
    }).join('');

    const activeChip = q.qaChips.find((c) => c.id === state.activeQaChip[q.id]);
    const allComments = [...q.comments, ...(state.extraComments[q.id] || [])];

    const remediationHtml = isSubmitted ? `
      <section class="remediation-stack" id="remediation-panel" aria-label="Clinical Explanation">
        <div class="obj-banner ${isCorrect ? 'is-correct' : 'is-wrong'}">
          <div class="obj-status">
            <span>${isCorrect ? 'Correct Answer' : `Incorrect · You picked ${pickedId}`}</span>
            ${!isCorrect && conf === 'sure' ? '<span class="chip chip-danger" style="font-size:10px;padding:2px 7px;">Blind Spot · Sure</span>' : ''}
          </div>
          <p class="obj-text">${escapeHtml(q.objective)}</p>
        </div>

        <div class="contrast-grid">
          ${!isCorrect ? `
            <div class="contrast-item picked">
              <div class="contrast-tag">Why Not Choice ${pickedOpt.id}? (When would it fit?)</div>
              <p class="contrast-body">${escapeHtml(pickedOpt.contrast)}</p>
            </div>
          ` : ''}
          <div class="contrast-item right">
            <div class="contrast-tag">Why Choice ${correctOpt.id} Wins</div>
            <p class="contrast-body">${escapeHtml(correctOpt.contrast)}</p>
          </div>
        </div>

        <div class="remedy-actions">
          <button type="button" class="remedy-link-btn accent" id="btn-open-concept">
            <span>▶ Note &amp; ${escapeHtml(q.linkedChapter.timestampLabel)} Clip</span>
          </button>
          <button type="button" class="remedy-link-btn ${isSaved ? 'saved' : ''}" id="btn-save-pearl">
            <span>${isSaved ? '✓ Saved to Recall' : '+ Save Pearl Card'}</span>
          </button>
        </div>

        <div class="card" style="padding:13px;">
          <div class="section-label" style="margin:0 0 8px;">Ask About This Distractor</div>
          <div class="chip-row">
            ${q.qaChips.map((chip) => `
              <button type="button" class="qa-chip ${activeChip?.id === chip.id ? 'active' : ''}" data-qa-chip="${chip.id}">${escapeHtml(chip.label)}</button>
            `).join('')}
          </div>
          ${activeChip ? `<div class="qa-reply">${escapeHtml(activeChip.reply)}</div>` : ''}
        </div>

        <div class="card" style="padding:13px;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">
            <span class="section-label" style="margin:0;">Peer Clinical Thread (${allComments.length})</span>
            <span style="font-size:11px;color:var(--correct);font-weight:600;">Unlocked</span>
          </div>
          ${allComments.map((c) => {
            const voted = !!state.votedComments[c.id];
            return `
              <div class="comment-item">
                <div class="comment-head">
                  <div class="comment-author">
                    <span>${escapeHtml(c.author)}</span>
                    <span class="fellow-badge">${escapeHtml(c.badge)}</span>
                  </div>
                  <button type="button" class="upvote-btn ${voted ? 'voted' : ''}" data-upvote="${c.id}">▲ ${c.votes + (voted ? 1 : 0)}</button>
                </div>
                <p class="comment-body">${escapeHtml(c.text)}</p>
              </div>
            `;
          }).join('')}
          <form class="comment-form" id="peer-comment-form">
            <input class="comment-input" id="peer-comment-input" type="text" placeholder="Share a mnemonic or stem pearl..." aria-label="Add clinical note">
            <button type="submit" class="btn-secondary" style="min-height:38px;padding:0 12px;font-size:12px;">Post</button>
          </form>
        </div>
      </section>
    ` : '';

    appBody.innerHTML = `
      <div class="q-shell">
        <div class="q-topbar">
          <div class="q-meta">
            <span class="mono">Q ${state.currentQIndex + 1}/${DATA.questions.length}</span>
            <span class="q-timer" id="practice-timer">${formatMMSS(state.qElapsedSec)}</span>
          </div>
          <div class="q-actions">
            <button type="button" class="btn-icon" id="btn-open-labs" aria-label="Open reference lab values" title="Labs">Labs</button>
            <button type="button" class="btn-icon" id="btn-reader-prefs" aria-label="Text size and theme settings" title="Reader settings">Aa</button>
            <button type="button" class="btn-icon ${isFlagged ? 'flagged' : ''}" id="btn-flag-q" aria-label="Flag question" aria-pressed="${isFlagged}" title="Flag">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="${isFlagged ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
              </svg>
            </button>
          </div>
        </div>

        <div class="q-scroll" id="q-scroll">
          <div class="q-context-row">
            <div class="q-tags">
              ${q.tags.map((t) => `<span class="chip" style="font-size:11px;padding:3px 8px;">${escapeHtml(t)}</span>`).join('')}
            </div>
            <button type="button" class="highlight-toggle ${state.highlightMode ? 'active' : ''}" id="btn-highlight-mode" aria-pressed="${state.highlightMode}">
              <span>✎</span> ${state.highlightMode ? 'Highlighting' : 'Highlight'}
            </button>
          </div>

          <div class="vitals-grid">
            ${q.vitals.map((v) => `
              <div class="vital-cell">
                <div class="vital-label">${escapeHtml(v.label)}</div>
                <div class="vital-val ${v.abnormal ? 'abnormal' : ''}">${escapeHtml(v.value)}</div>
              </div>
            `).join('')}
          </div>

          <p class="q-stem ${state.highlightMode ? 'highlight-mode' : ''}" id="q-stem">${stemHtml}</p>

          ${mediaHtml}

          <p class="q-leadin">${escapeHtml(q.leadIn)}</p>

          ${!isSubmitted ? `
            <div class="swipe-hint">
              <span>Tap once to select · Two-step lock</span>
              <span>Swipe left or S to cross out</span>
            </div>
          ` : ''}

          <div class="options-list" id="options-list">${optionsHtml}</div>

          ${!isSubmitted ? `
            <div class="confidence-strip">
              <span class="confidence-label">Confidence</span>
              <div class="confidence-pills">
                ${['guess', '50-50', 'sure'].map((level) => `
                  <button type="button" class="conf-pill ${conf === level ? 'active' : ''}" data-conf="${level}">${level === 'guess' ? 'Guess' : level === '50-50' ? '50-50' : 'Sure'}</button>
                `).join('')}
              </div>
            </div>
          ` : ''}

          ${remediationHtml}
        </div>

        <div class="q-bottombar">
          <button type="button" class="btn-secondary" id="btn-prev-q" ${state.currentQIndex === 0 ? 'disabled' : ''}>←</button>
          ${isSubmitted
            ? `<button type="button" class="btn-secondary" id="btn-peek-stem">Peek Stem</button>
               <button type="button" class="btn-primary" id="btn-next-q">${state.currentQIndex < DATA.questions.length - 1 ? 'Next Case →' : 'View Mastery →'}</button>`
            : `<button type="button" class="btn-primary" id="btn-submit-answer" ${!pickedId ? 'disabled' : ''}>Submit Answer</button>`
          }
        </div>
      </div>
    `;

    // Wire topbar actions
    document.getElementById('btn-open-labs').addEventListener('click', openLabsSheet);
    document.getElementById('btn-reader-prefs').addEventListener('click', openReaderPrefsSheet);
    document.getElementById('btn-flag-q').addEventListener('click', () => {
      state.flagged[q.id] = !state.flagged[q.id];
      showToast(state.flagged[q.id] ? 'Bookmarked for review' : 'Removed bookmark');
      renderPractice();
    });

    // Highlight toggle & clause tap
    document.getElementById('btn-highlight-mode').addEventListener('click', () => {
      state.highlightMode = !state.highlightMode;
      showToast(state.highlightMode ? 'Tap any phrase in the stem to highlight' : 'Highlight mode off');
      renderPractice();
    });
    document.querySelectorAll('[data-clause-idx]').forEach((span) => {
      span.addEventListener('click', () => {
        if (!state.highlightMode) return;
        const idx = Number(span.dataset.clauseIdx);
        const set = state.highlights[q.id];
        if (set.has(idx)) set.delete(idx);
        else set.add(idx);
        span.classList.toggle('highlighted', set.has(idx));
      });
    });

    // Media viewer launch
    const mediaBtn = document.getElementById('btn-expand-media');
    if (mediaBtn) {
      mediaBtn.addEventListener('click', () => openMediaViewer(q.media));
    }

    // Two-step option selection + Strike button + Swipe-left gesture
    document.querySelectorAll('[data-pick-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (isSubmitted) return;
        const optId = btn.dataset.pickOpt;
        state.struck[q.id].delete(optId);
        state.selected[q.id] = optId;
        renderPractice();
      });
    });

    document.querySelectorAll('[data-strike-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const optId = btn.dataset.strikeOpt;
        const set = state.struck[q.id];
        if (set.has(optId)) {
          set.delete(optId);
        } else {
          set.add(optId);
          if (state.selected[q.id] === optId) delete state.selected[q.id];
        }
        renderPractice();
      });
    });

    if (!isSubmitted) {
      document.querySelectorAll('[data-opt-row]').forEach((row) => {
        let startX = null;
        row.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
        row.addEventListener('touchend', (e) => {
          if (startX === null) return;
          const dx = e.changedTouches[0].clientX - startX;
          startX = null;
          if (dx < -45) {
            const optId = row.dataset.optRow;
            const set = state.struck[q.id];
            if (set.has(optId)) set.delete(optId);
            else {
              set.add(optId);
              if (state.selected[q.id] === optId) delete state.selected[q.id];
            }
            showToast(set.has(optId) ? `Struck out ${optId}` : `Restored ${optId}`);
            renderPractice();
          }
        }, { passive: true });
      });
    }

    document.querySelectorAll('[data-conf]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.confidence[q.id] = btn.dataset.conf;
        renderPractice();
      });
    });

    // Bottombar actions
    document.getElementById('btn-prev-q').addEventListener('click', () => {
      if (state.currentQIndex > 0) {
        state.currentQIndex -= 1;
        state.qElapsedSec = 0;
        renderPractice();
      }
    });

    const submitBtn = document.getElementById('btn-submit-answer');
    if (submitBtn) {
      submitBtn.addEventListener('click', () => {
        if (!state.selected[q.id]) return;
        state.submitted[q.id] = true;
        renderPractice();
        setTimeout(() => {
          document.getElementById('remediation-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      });
    }

    const peekBtn = document.getElementById('btn-peek-stem');
    if (peekBtn) peekBtn.addEventListener('click', () => openPeekStemSheet(q));

    const nextBtn = document.getElementById('btn-next-q');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (state.currentQIndex < DATA.questions.length - 1) {
          state.currentQIndex += 1;
          state.qElapsedSec = 0;
          renderPractice();
        } else {
          switchTab('mastery');
        }
      });
    }

    // Remediation actions
    if (isSubmitted) {
      document.getElementById('btn-open-concept').addEventListener('click', () => openConceptDrawer(q));
      document.getElementById('btn-save-pearl').addEventListener('click', () => {
        if (!state.savedPearls[q.id]) {
          state.savedPearls[q.id] = true;
          state.recallCards.unshift({ id: `pearl-${q.id}`, ...q.pearl });
          state.recallIndex = 0;
          state.recallFlipped = false;
          showToast('Saved pearl to Today → Rapid Recall');
        } else {
          showToast('Already in your Rapid Recall deck');
        }
        renderPractice();
      });
      document.querySelectorAll('[data-qa-chip]').forEach((chipBtn) => {
        chipBtn.addEventListener('click', () => {
          const cid = chipBtn.dataset.qaChip;
          state.activeQaChip[q.id] = state.activeQaChip[q.id] === cid ? null : cid;
          renderPractice();
        });
      });
      document.querySelectorAll('[data-upvote]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.upvote;
          state.votedComments[id] = !state.votedComments[id];
          renderPractice();
        });
      });
      document.getElementById('peer-comment-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const input = document.getElementById('peer-comment-input');
        const text = input.value.trim();
        if (!text) return;
        state.extraComments[q.id].push({
          id: `user-${Date.now()}`,
          author: 'You (On-Call)',
          badge: DATA.tracks[state.track].label,
          time: 'just now',
          text,
          votes: 1,
        });
        showToast('Clinical note added to thread');
        renderPractice();
      });
    }
  }

  // =========================================
  // RENDER: TAB 3 — LEARN (Pinned Video + Notes)
  // =========================================
  function renderLearnActiveChapterHighlight() {
    document.querySelectorAll('[data-chapter-pill]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.chapterPill === state.activeChapterId);
    });
    document.querySelectorAll('[data-note-chapter]').forEach((sec) => {
      sec.classList.toggle('active-chapter', sec.dataset.noteChapter === state.activeChapterId);
    });
  }

  function renderLearn() {
    const lec = DATA.lecture;
    const progressPct = (state.videoTimeSec / lec.totalSeconds) * 100;
    const ic = lec.inlineCheck;

    const mediaDockHtml = state.audioOnly ? `
      <div class="audio-dock-card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div style="font-size:10px;font-weight:700;color:#2AD1C0;letter-spacing:0.06em;text-transform:uppercase;">Commute Audio-Only · 64 kbps</div>
            <div style="font-size:14px;font-weight:700;margin-top:2px;">${escapeHtml(lec.title)}</div>
          </div>
          <button type="button" class="video-ctrl-pill active" id="btn-toggle-audio">Video</button>
        </div>
        <div style="display:flex;align-items:center;gap:10px;">
          <button type="button" class="video-play-btn" id="btn-video-play" aria-label="${state.videoPlaying ? 'Pause' : 'Play'}">
            ${state.videoPlaying ? '❚❚' : '▶'}
          </button>
          <div class="audio-wave ${state.videoPlaying ? 'playing' : ''}">
            <span></span><span></span><span></span><span></span><span></span><span></span><span></span>
          </div>
          <span class="mono" id="video-time-label" style="font-size:11px;margin-left:auto;color:#CBD5E1;">${formatMMSS(state.videoTimeSec)} / ${formatMMSS(lec.totalSeconds)}</span>
        </div>
        <div style="display:flex;align-items:center;gap:6px;">
          <button type="button" class="video-ctrl-pill" id="btn-video-speed">${state.videoSpeed}×</button>
          <button type="button" class="video-ctrl-pill ${state.trimSilences ? 'active' : ''}" id="btn-trim-silences">Trim Silences</button>
        </div>
      </div>
    ` : `
      <div class="video-stage">
        <img src="${lec.thumbnail}" alt="${escapeHtml(lec.title)}">
        <div class="video-scrim">
          <div class="video-top-row">
            <span class="video-badge">${escapeHtml(lec.speaker)}</span>
            <button type="button" class="video-ctrl-pill" id="btn-toggle-audio">Audio Only</button>
          </div>
          <div>
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
              <button type="button" class="video-play-btn" id="btn-video-play" aria-label="${state.videoPlaying ? 'Pause lecture' : 'Play lecture'}">
                ${state.videoPlaying ? '❚❚' : '▶'}
              </button>
              <div class="video-progress" id="video-progress-bar">
                <div class="video-progress-fill" id="video-progress-fill" style="width:${progressPct}%"></div>
              </div>
              <span class="mono" id="video-time-label" style="font-size:11px;color:#E2E8F0;white-space:nowrap;">${formatMMSS(state.videoTimeSec)} / ${formatMMSS(lec.totalSeconds)}</span>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <span style="font-size:12px;font-weight:700;color:#F8FAFC;">${escapeHtml(lec.title)}</span>
              <div style="display:flex;gap:5px;">
                <button type="button" class="video-ctrl-pill" id="btn-video-speed">${state.videoSpeed}×</button>
                <button type="button" class="video-ctrl-pill ${state.trimSilences ? 'active' : ''}" id="btn-trim-silences">Trim</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    appBody.innerHTML = `
      <div class="learn-shell">
        <div class="video-dock">${mediaDockHtml}</div>
        <div class="chapter-strip" id="chapter-strip">
          ${lec.chapters.map((ch) => `
            <button type="button" class="chapter-pill ${state.activeChapterId === ch.id ? 'active' : ''}" data-chapter-pill="${ch.id}">
              <span class="mono" style="font-size:11px;">${escapeHtml(ch.label)}</span>
              <span>${escapeHtml(ch.short)}</span>
            </button>
          `).join('')}
        </div>
        <div class="notes-scroll ${state.buzzMode ? 'buzz-active' : ''}" id="notes-scroll">
          <div class="notes-toolbar">
            <span style="font-size:12px;font-weight:700;color:var(--ink-muted);">Synced Smart Notes</span>
            <button type="button" class="buzz-toggle ${state.buzzMode ? 'active' : ''}" id="btn-buzz-toggle" aria-pressed="${state.buzzMode}">
              ★ High-Yield Buzzwords
            </button>
          </div>

          ${lec.chapters.map((ch) => `
            <article class="note-section ${state.activeChapterId === ch.id ? 'active-chapter' : ''}" data-note-chapter="${ch.id}">
              <div class="note-section-head">
                <h3 class="note-section-title">${escapeHtml(ch.title)}</h3>
                <button type="button" class="note-ts-btn" data-jump-sec="${ch.time}">${escapeHtml(ch.label)}</button>
              </div>
              <p class="note-prose">${ch.html}</p>
            </article>
          `).join('')}

          <div class="card" style="margin-top:12px;border-color:var(--accent);">
            <div class="section-label" style="margin:0 0 6px;color:var(--accent);">Inline 15-Second Recall Check</div>
            <p style="font-size:13.5px;font-weight:600;line-height:1.45;margin:0 0 10px;">${escapeHtml(ic.prompt)}</p>
            <div style="display:flex;flex-direction:column;gap:6px;">
              ${ic.options.map((opt, idx) => {
                const picked = state.inlineCheckPicked === idx;
                const done = state.inlineCheckPicked !== null;
                let style = 'text-align:left;justify-content:flex-start;min-height:40px;font-size:13px;';
                if (done && idx === ic.correctIndex) style += 'background:var(--correct-soft);border-color:var(--correct);color:var(--correct);';
                else if (done && picked && idx !== ic.correctIndex) style += 'background:var(--danger-soft);border-color:var(--danger);color:var(--danger);';
                return `<button type="button" class="btn-secondary" data-inline-opt="${idx}" style="${style}">${escapeHtml(opt)}</button>`;
              }).join('')}
            </div>
            ${state.inlineCheckPicked !== null ? `
              <p style="font-size:12.5px;line-height:1.45;color:var(--ink-secondary);margin:10px 0 0;">${escapeHtml(ic.feedback)}</p>
            ` : ''}
          </div>
        </div>
      </div>
    `;

    document.getElementById('btn-video-play').addEventListener('click', () => {
      state.videoPlaying = !state.videoPlaying;
      renderLearn();
    });
    document.getElementById('btn-toggle-audio').addEventListener('click', () => {
      state.audioOnly = !state.audioOnly;
      showToast(state.audioOnly ? 'Audio-only commute mode enabled' : 'Video player restored');
      renderLearn();
    });
    document.getElementById('btn-video-speed').addEventListener('click', () => {
      const speeds = [1, 1.25, 1.5, 2];
      const next = speeds[(speeds.indexOf(state.videoSpeed) + 1) % speeds.length];
      state.videoSpeed = next;
      renderLearn();
    });
    document.getElementById('btn-trim-silences').addEventListener('click', () => {
      state.trimSilences = !state.trimSilences;
      showToast(state.trimSilences ? 'Trim Silences ON (~15% faster)' : 'Original pacing');
      renderLearn();
    });

    const progBar = document.getElementById('video-progress-bar');
    if (progBar) {
      progBar.addEventListener('click', (e) => {
        const rect = progBar.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        state.videoTimeSec = ratio * lec.totalSeconds;
        renderLearn();
      });
    }

    document.getElementById('btn-buzz-toggle').addEventListener('click', () => {
      state.buzzMode = !state.buzzMode;
      renderLearn();
    });

    const jumpToChapter = (chId) => {
      const ch = lec.chapters.find((c) => c.id === chId);
      if (!ch) return;
      state.activeChapterId = ch.id;
      state.videoTimeSec = ch.time;
      renderLearn();
      document.querySelector(`[data-note-chapter="${ch.id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };

    document.querySelectorAll('[data-chapter-pill]').forEach((btn) => {
      btn.addEventListener('click', () => jumpToChapter(btn.dataset.chapterPill));
    });
    document.querySelectorAll('[data-jump-sec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const t = Number(btn.dataset.jumpSec);
        const ch = lec.chapters.find((c) => c.time === t);
        if (ch) {
          state.activeChapterId = ch.id;
          state.videoTimeSec = t;
          state.videoPlaying = true;
          renderLearn();
        }
      });
    });

    document.querySelectorAll('.term-link').forEach((btn) => {
      btn.addEventListener('click', () => openGlossarySheet(btn.dataset.term));
    });

    document.querySelectorAll('[data-inline-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.inlineCheckPicked = Number(btn.dataset.inlineOpt);
        renderLearn();
      });
    });
  }

  // =========================================
  // RENDER: TAB 4 — MOCKS (Forensics / Strict Exam Skin)
  // =========================================
  function startMockSimulation() {
    state.mockView = 'sim';
    state.mockIndex = 0;
    state.mockAnswers = {};
    state.mockInitialAnswer = {};
    state.mockFlagged = {};
    state.mockChanges = 0;
    state.mockChangedFromCorrect = 0;
    state.mockEndTimeMs = Date.now() + 7 * 60 * 1000; // 7 min block for 5 vignettes
  }

  function finishMockSimulation() {
    state.mockView = 'sim-result';
    state.mockEndTimeMs = null;
    render();
  }

  function renderMocks() {
    const isSim = state.mockView === 'sim';
    statusBar.classList.toggle('exam-mode', isSim);
    bottomNav.classList.toggle('hidden', isSim);

    if (isSim) {
      const q = DATA.questions[state.mockIndex];
      const remSec = Math.max(0, Math.round(((state.mockEndTimeMs || Date.now()) - Date.now()) / 1000));
      const picked = state.mockAnswers[q.id];
      const flagged = !!state.mockFlagged[q.id];

      appBody.innerHTML = `
        <div class="q-shell">
          <div class="q-topbar exam-mode">
            <div class="q-meta">
              <span>Item ${state.mockIndex + 1} of ${DATA.questions.length}</span>
              <span class="q-timer" id="mock-timer">${formatMMSS(remSec)}</span>
            </div>
            <div class="q-actions">
              <button type="button" class="btn-icon" id="mock-labs-btn">Labs</button>
              <button type="button" class="btn-icon ${flagged ? 'flagged' : ''}" id="mock-flag-btn" aria-label="Mark question">${flagged ? '★' : '☆'}</button>
              <button type="button" class="btn-icon" id="mock-end-btn" style="color:#FCA5A5;font-size:12px;">End</button>
            </div>
          </div>

          <div class="q-scroll exam-mode">
            <div style="font-size:11px;font-weight:700;color:var(--ink-muted);text-transform:uppercase;letter-spacing:0.05em;margin-bottom:8px;">
              Strict Simulation · Timer runs continuously in background
            </div>
            <div class="card" style="margin-bottom:12px;">
              <p class="q-stem" style="margin-bottom:10px;">${escapeHtml(q.stemClauses.join(''))}</p>
              <p class="q-leadin" style="margin-bottom:0;">${escapeHtml(q.leadIn)}</p>
            </div>
            <div class="options-list">
              ${q.options.map((opt) => `
                <div class="option-row ${picked === opt.id ? 'selected' : ''}">
                  <button type="button" class="option-main" data-mock-pick="${opt.id}">
                    <span class="option-letter">${opt.id}</span>
                    <span class="option-text">${escapeHtml(opt.text)}</span>
                  </button>
                </div>
              `).join('')}
            </div>

            <div class="section-label" style="margin-top:18px;">Question Navigator Grid</div>
            <div class="nav-grid">
              ${DATA.questions.map((item, idx) => {
                let c = 'nav-q-btn';
                if (idx === state.mockIndex) c += ' current';
                if (state.mockAnswers[item.id]) c += ' answered';
                if (state.mockFlagged[item.id]) c += ' flagged';
                return `<button type="button" class="${c}" data-mock-jump="${idx}">${idx + 1}</button>`;
              }).join('')}
            </div>
          </div>

          <div class="q-bottombar">
            <button type="button" class="btn-secondary" id="mock-prev" ${state.mockIndex === 0 ? 'disabled' : ''}>← Prev</button>
            ${state.mockIndex < DATA.questions.length - 1
              ? `<button type="button" class="btn-primary" id="mock-next">Next Item →</button>`
              : `<button type="button" class="btn-primary" id="mock-finish-block">End &amp; Score Block</button>`
            }
          </div>
        </div>
      `;

      document.getElementById('mock-labs-btn').addEventListener('click', openLabsSheet);
      document.getElementById('mock-flag-btn').addEventListener('click', () => {
        state.mockFlagged[q.id] = !state.mockFlagged[q.id];
        renderMocks();
      });
      document.getElementById('mock-end-btn').addEventListener('click', finishMockSimulation);
      document.querySelectorAll('[data-mock-pick]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const optId = btn.dataset.mockPick;
          const prev = state.mockAnswers[q.id];
          if (!state.mockInitialAnswer[q.id]) {
            state.mockInitialAnswer[q.id] = optId;
          } else if (prev && prev !== optId) {
            state.mockChanges += 1;
            const prevWasCorrect = q.options.find((o) => o.id === prev)?.isCorrect;
            const newIsCorrect = q.options.find((o) => o.id === optId)?.isCorrect;
            if (prevWasCorrect && !newIsCorrect) state.mockChangedFromCorrect += 1;
          }
          state.mockAnswers[q.id] = optId;
          renderMocks();
        });
      });
      document.querySelectorAll('[data-mock-jump]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.mockIndex = Number(btn.dataset.mockJump);
          renderMocks();
        });
      });
      document.getElementById('mock-prev').addEventListener('click', () => {
        if (state.mockIndex > 0) { state.mockIndex -= 1; renderMocks(); }
      });
      const nextEl = document.getElementById('mock-next');
      if (nextEl) nextEl.addEventListener('click', () => { state.mockIndex += 1; renderMocks(); });
      const finEl = document.getElementById('mock-finish-block');
      if (finEl) finEl.addEventListener('click', finishMockSimulation);
      return;
    }

    // Results & Forensics View
    const isLiveResult = state.mockView === 'sim-result';
    let scorePct = 74;
    let totalChanged = 7;
    let changedWrong = 5;
    let pacingLabel = '4 Qs > 2.5m';

    if (isLiveResult) {
      const correctCount = DATA.questions.filter((q) => q.options.find((o) => o.id === state.mockAnswers[q.id])?.isCorrect).length;
      scorePct = Math.round((correctCount / DATA.questions.length) * 100);
      totalChanged = state.mockChanges;
      changedWrong = state.mockChangedFromCorrect;
      pacingLabel = `${Object.keys(state.mockAnswers).length}/${DATA.questions.length} answered`;
    }

    appBody.innerHTML = `
      <div class="view-pad">
        <div class="screen-header">
          <div>
            <h2 class="screen-title">Mock Exams</h2>
            <p class="screen-subtitle">Behavioral forensics &amp; realistic timed blocks</p>
          </div>
        </div>

        <div class="seg-switch">
          <button type="button" class="seg-btn active" id="seg-forensics">Results &amp; Forensics</button>
          <button type="button" class="seg-btn" id="seg-start-sim">Strict Exam Sim</button>
        </div>

        <div class="card">
          <div class="score-hero">
            <div>
              <div class="section-label" style="margin:0;">${isLiveResult ? 'Your Completed Block' : 'Last Full Mock · Paper 1'}</div>
              <div class="score-big">${scorePct}%</div>
            </div>
            <span class="chip ${scorePct >= 70 ? 'chip-correct' : 'chip-warning'}">${scorePct >= 70 ? 'Pass Projection' : 'Needs Review'}</span>
          </div>
          <p class="screen-subtitle" style="margin-bottom:8px;">
            ${isLiveResult
              ? 'Recorded using continuous wall-clock timing (drift-proof across calls).'
              : 'Estimated 71st percentile among FCPS Part 1 Medicine candidates.'
            }
          </p>
          <div class="forensic-grid">
            <div class="forensic-stat">
              <div class="forensic-val ${changedWrong > 0 ? 'bad' : 'good'}">${changedWrong} of ${totalChanged}</div>
              <div class="forensic-label">Answer changes went Correct → Incorrect</div>
            </div>
            <div class="forensic-stat">
              <div class="forensic-val warn">${escapeHtml(pacingLabel)}</div>
              <div class="forensic-label">${isLiveResult ? 'Completed items before End' : 'Spent >2.5m &amp; still missed'}</div>
            </div>
          </div>
        </div>

        <div class="section-label">Upcoming Exam Simulations</div>
        <div class="card">
          <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:10px;">
            <div>
              <div style="font-size:15px;font-weight:700;">5-Item Rapid Strict Block</div>
              <div style="font-size:12px;color:var(--ink-muted);margin-top:2px;">7 min · No explanations · Navigator Grid · Wall-clock timer</div>
            </div>
            <span class="chip chip-accent" style="font-size:11px;">Live</span>
          </div>
          <button type="button" class="btn-primary" id="btn-launch-sim" style="width:100%;">Start Strict Simulation →</button>
        </div>

        <div class="card">
          <div style="font-size:14px;font-weight:700;">Exam-Day Pacing Insight</div>
          <p style="font-size:13px;line-height:1.5;color:var(--ink-secondary);margin:6px 0 0;">
            Avoid second-guessing your first instinct unless you identify a specific missed lab or vital sign (e.g., <strong>BP 82/54</strong> or <strong>urine pH 6.4</strong>). Changing answers cost you roughly <strong>+6%</strong> on your last mock.
          </p>
        </div>
      </div>
    `;

    document.getElementById('seg-start-sim').addEventListener('click', () => {
      startMockSimulation();
      renderMocks();
    });
    document.getElementById('btn-launch-sim').addEventListener('click', () => {
      startMockSimulation();
      renderMocks();
    });
  }

  // =========================================
  // RENDER: TAB 5 — MASTERY (Heatmap + Quadrant + Pod)
  // =========================================
  function renderMastery() {
    statusBar.classList.remove('exam-mode');
    bottomNav.classList.remove('hidden');

    const hm = DATA.heatmap;
    const selectedNote = hm.notes[state.selectedHmCell] || {
      weakest: 'Review high-yield clinical stems in this intersection',
      due: 2,
      targetQ: 'q1',
    };

    // Tally live quadrant counts
    let sureWrong = 2;
    let sureRight = 14;
    let guessRight = 5;
    let guessWrong = 4;
    DATA.questions.forEach((q) => {
      if (!state.submitted[q.id]) return;
      const ok = !!q.options.find((o) => o.id === state.selected[q.id])?.isCorrect;
      const cf = state.confidence[q.id] || '50-50';
      if (cf === 'sure' && !ok) sureWrong += 1;
      else if (cf === 'sure' && ok) sureRight += 1;
      else if (ok) guessRight += 1;
      else guessWrong += 1;
    });

    appBody.innerHTML = `
      <div class="view-pad">
        <div class="screen-header">
          <div>
            <h2 class="screen-title">Mastery</h2>
            <p class="screen-subtitle">${escapeHtml(DATA.tracks[state.track].label)} readiness · Actionable weak spots</p>
          </div>
          <span class="chip chip-correct tabular">71% Avg</span>
        </div>

        <div class="section-label" style="margin-top:0;">Discipline × Organ System Heatmap</div>
        <div class="card" style="padding:12px;">
          <table class="heatmap-table" aria-label="Mastery percentage by discipline and organ system">
            <thead>
              <tr>
                <th class="row-head"></th>
                ${hm.systems.map((sys) => `<th>${sys}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${hm.disciplines.map((disc) => `
                <tr>
                  <th class="row-head">${disc}</th>
                  ${hm.systems.map((sys, idx) => {
                    const val = hm.values[disc][idx];
                    const cls = val < 60 ? 'hm-low' : val < 75 ? 'hm-mid' : 'hm-high';
                    const key = `${disc}-${sys}`;
                    return `<td><button type="button" class="hm-cell ${cls} ${state.selectedHmCell === key ? 'selected' : ''}" data-hm-cell="${key}" aria-label="${disc} ${sys} ${val} percent">${val}%</button></td>`;
                  }).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="card-subtle" style="margin-top:10px;display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <div>
              <div style="font-size:12px;font-weight:700;color:var(--ink);">${escapeHtml(state.selectedHmCell.replace('-', ' × '))}</div>
              <div style="font-size:11.5px;color:var(--ink-muted);margin-top:2px;">${escapeHtml(selectedNote.weakest)}</div>
            </div>
            <button type="button" class="btn-primary" id="btn-drill-cell" style="min-height:38px;padding:0 12px;font-size:12px;white-space:nowrap;">Drill ${selectedNote.due} →</button>
          </div>
        </div>

        <div class="section-label">Confidence vs. Accuracy Matrix</div>
        <div class="quad-grid">
          <div class="quad-cell danger">
            <div class="quad-count" style="color:var(--danger);">${sureWrong}</div>
            <div class="quad-title">Confident + Wrong</div>
            <div class="quad-desc">Priority blind spots</div>
          </div>
          <div class="quad-cell">
            <div class="quad-count" style="color:var(--correct);">${sureRight}</div>
            <div class="quad-title">Confident + Right</div>
            <div class="quad-desc">Exam-ready mastery</div>
          </div>
          <div class="quad-cell">
            <div class="quad-count" style="color:var(--warning);">${guessRight}</div>
            <div class="quad-title">Guessed + Right</div>
            <div class="quad-desc">Fragile knowledge</div>
          </div>
          <div class="quad-cell">
            <div class="quad-count" style="color:var(--ink-muted);">${guessWrong}</div>
            <div class="quad-title">Uncertain + Wrong</div>
            <div class="quad-desc">Review Smart Notes</div>
          </div>
        </div>

        <div class="section-label">Study Pod · ${escapeHtml(DATA.pod.name)}</div>
        <div class="card">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
            <span style="font-size:12px;font-weight:700;color:var(--ink-muted);">Weekly Goal: ${escapeHtml(DATA.pod.weeklyGoal)}</span>
            <button type="button" class="chip chip-accent" id="btn-pod-challenge">Challenge Pod →</button>
          </div>
          ${DATA.pod.members.map((m) => `
            <div class="pod-member">
              <div class="pod-avatar">${escapeHtml(m.initials)}</div>
              <div class="pod-info">
                <div class="pod-name">${escapeHtml(m.name)}</div>
                <div class="pod-status">${escapeHtml(m.role)} · ${escapeHtml(m.progress)}</div>
                <div class="progress-track" style="margin:5px 0 0;height:4px;"><div class="progress-fill" style="width:${m.pct}%"></div></div>
              </div>
              <span class="mono" style="font-size:11.5px;font-weight:700;color:var(--ink-secondary);">${m.pct}%</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    document.querySelectorAll('[data-hm-cell]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedHmCell = btn.dataset.hmCell;
        renderMastery();
      });
    });

    document.getElementById('btn-drill-cell').addEventListener('click', () => {
      const idx = DATA.questions.findIndex((q) => q.id === selectedNote.targetQ);
      state.currentQIndex = idx >= 0 ? idx : 0;
      switchTab('practice');
    });

    document.getElementById('btn-pod-challenge').addEventListener('click', () => {
      showToast(`Shared "${DATA.pod.challengeText}" to ${DATA.pod.name}`);
    });
  }

  // Main render dispatcher
  function render() {
    if (state.activeTab !== 'mocks') {
      statusBar.classList.remove('exam-mode');
      bottomNav.classList.remove('hidden');
    }
    if (state.activeTab === 'today') renderToday();
    else if (state.activeTab === 'practice') renderPractice();
    else if (state.activeTab === 'learn') renderLearn();
    else if (state.activeTab === 'mocks') renderMocks();
    else if (state.activeTab === 'mastery') renderMastery();
  }

  // Wire bottom nav
  document.querySelectorAll('.bottom-nav .nav-item').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // Wire desktop companion panel
  document.querySelectorAll('#track-selector .stage-pill').forEach((btn) => {
    btn.addEventListener('click', () => applyTrack(btn.dataset.track));
  });
  document.querySelectorAll('#stage-theme-selector .stage-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyTheme(btn.dataset.themeChoice);
      if (state.activeTab === 'practice' && currentQuestion().media?.type === 'ecg') render();
    });
  });
  document.getElementById('btn-offline-sim').addEventListener('click', () => setOfflineMode(!state.offlineMode));

  document.getElementById('jump-ecg-q').addEventListener('click', () => {
    state.currentQIndex = 0;
    switchTab('practice');
  });
  document.getElementById('jump-cxr-q').addEventListener('click', () => {
    state.currentQIndex = 1;
    switchTab('practice');
  });
  document.getElementById('jump-labs').addEventListener('click', openLabsSheet);
  document.getElementById('jump-learn-video').addEventListener('click', () => switchTab('learn'));
  document.getElementById('jump-mock-sim').addEventListener('click', () => {
    startMockSimulation();
    switchTab('mocks');
  });

  // Keyboard accessibility for quick testing (Esc closes overlays)
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!viewerOverlay.classList.contains('hidden')) viewerOverlay.classList.add('hidden');
      else if (!sheetBackdrop.classList.contains('hidden')) closeSheet();
    }
  });

  // Boot
  applyTheme('daylight');
  render();
})();
