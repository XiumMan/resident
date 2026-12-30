export function EcgSvg({ theme, withFindings }) {
  const isNight = theme === 'night';
  const bg = isNight ? '#101A2B' : '#FFF8F3';
  const gridMinor = isNight ? 'rgba(46,230,176,0.10)' : 'rgba(220,38,38,0.11)';
  const gridMajor = isNight ? 'rgba(46,230,176,0.22)' : 'rgba(220,38,38,0.22)';
  const ink = isNight ? '#E2E8F0' : '#0F172A';
  const labelColor = isNight ? '#94A3B8' : '#334155';

  const steBeat = (x, y, amp) => {
    const h = amp;
    return `L ${x} ${y} Q ${x + 7} ${y - 7} ${x + 14} ${y} L ${x + 21} ${y} L ${x + 25} ${y + 6} L ${x + 31} ${y - 34} L ${x + 36} ${y - h} Q ${x + 48} ${y - h - 10} ${x + 62} ${y - 3} L ${x + 74} ${y}`;
  };

  const leadII = `M 10 42 ${steBeat(24, 42, 10)} ${steBeat(108, 42, 10)} ${steBeat(192, 42, 10)} ${steBeat(276, 42, 10)} L 388 42`;
  const leadIII = `M 10 92 ${steBeat(24, 92, 19)} ${steBeat(108, 92, 19)} ${steBeat(192, 92, 19)} ${steBeat(276, 92, 19)} L 388 92`;
  const leadaVF = `M 10 142 ${steBeat(24, 142, 14)} ${steBeat(108, 142, 14)} ${steBeat(192, 142, 14)} ${steBeat(276, 142, 14)} L 388 142`;
  const leadV4R = `M 10 192 ${steBeat(24, 192, 16)} ${steBeat(108, 192, 16)} ${steBeat(192, 192, 16)} ${steBeat(276, 192, 16)} L 388 192`;

  return (
    <svg
      viewBox="0 0 400 220"
      width="100%"
      role="img"
      aria-label="12-lead ECG showing ST elevation in leads II, III greater than II, aVF, and right-sided lead V4R"
      style={{ display: 'block', background: bg, borderRadius: 'var(--sq-sm)' }}
    >
      <defs>
        <pattern id="ecgSmall" width="8" height="8" patternUnits="userSpaceOnUse">
          <path d="M 8 0 L 0 0 0 8" fill="none" stroke={gridMinor} strokeWidth="0.6" />
        </pattern>
        <pattern id="ecgBig" width="40" height="40" patternUnits="userSpaceOnUse">
          <rect width="40" height="40" fill="url(#ecgSmall)" />
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke={gridMajor} strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="400" height="220" fill="url(#ecgBig)" />
      <g fontFamily="Noto Sans, Open Sans, -apple-system, system-ui, sans-serif" fontSize="10" fontWeight="600" fill={labelColor}>
        <text x="10" y="18">II</text>
        <text x="10" y="68">III</text>
        <text x="10" y="118">aVF</text>
        <text x="10" y="168">V4R</text>
        <text x="388" y="212" textAnchor="end" fontSize="9">25mm/s · 10mm/mV · HR 56</text>
      </g>
      <g fill="none" stroke={ink} strokeWidth="1.9" strokeLinejoin="round" strokeLinecap="round">
        <path d={leadII} />
        <path d={leadIII} />
        <path d={leadaVF} />
        <path d={leadV4R} />
      </g>
      {withFindings && (
        <g>
          <rect x="52" y="62" width="38" height="32" rx="6" fill="rgba(245,158,11,0.20)" stroke="#F59E0B" strokeWidth="2" />
          <rect x="136" y="164" width="38" height="30" rx="6" fill="rgba(46,230,176,0.22)" stroke="#2EE6B0" strokeWidth="2" />
          <rect x="102" y="59" width="132" height="20" rx="5" fill="rgba(15,23,42,0.88)" />
          <text x="168" y="73" fill="#FBBF24" fontSize="10" fontWeight="700" textAnchor="middle">STE III &gt; II (RCA)</text>
          <rect x="184" y="161" width="138" height="20" rx="5" fill="rgba(15,23,42,0.88)" />
          <text x="253" y="175" fill="#2EE6B0" fontSize="10" fontWeight="700" textAnchor="middle">V4R +4mm: RV Infarct</text>
        </g>
      )}
    </svg>
  );
}

export function CxrFindingsOverlay() {
  return (
    <svg className="findings-svg-overlay" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet">
      <ellipse cx="272" cy="140" rx="54" ry="72" fill="rgba(245,158,11,0.14)" stroke="#FBBF24" strokeWidth="2" strokeDasharray="6 4" />
      <path d="M 228 96 Q 238 140 232 184" fill="none" stroke="#2EE6B0" strokeWidth="2.5" />
      <line x1="196" y1="36" x2="196" y2="96" stroke="rgba(248,113,113,0.75)" strokeWidth="1.5" strokeDasharray="4 3" />
      <path d="M 196 58 L 210 58" stroke="#F87171" strokeWidth="2" />
      <polygon points="210,54 217,58 210,62" fill="#F87171" />
      <rect x="242" y="18" width="144" height="22" rx="6" fill="rgba(11,17,32,0.88)" />
      <text x="314" y="33" fill="#FBBF24" fontSize="10" fontWeight="700" textAnchor="middle">Absent lung markings (L)</text>
      <rect x="12" y="42" width="152" height="22" rx="6" fill="rgba(11,17,32,0.88)" />
      <text x="88" y="57" fill="#F87171" fontSize="10" fontWeight="700" textAnchor="middle">Tracheal midline marker</text>
      <rect x="234" y="232" width="152" height="22" rx="6" fill="rgba(11,17,32,0.88)" />
      <text x="310" y="247" fill="#2EE6B0" fontSize="10" fontWeight="700" textAnchor="middle">Visceral pleural edge</text>
    </svg>
  );
}
