export function LogoMark() {
  return (
    <>
      <svg className="res-logo" viewBox="0 0 128 128" width="32" height="32" aria-hidden="true">
        <defs>
          <linearGradient id="lgTop" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#2F5BFF" />
            <stop offset="0.55" stopColor="#1FA2FF" />
            <stop offset="1" stopColor="#00D9A3" />
          </linearGradient>
        </defs>
        <rect width="128" height="128" rx="34" fill="url(#lgTop)" />
        <path
          d="M42 96 V32 H66 A18 18 0 0 1 66 68 H42"
          fill="none"
          stroke="#fff"
          strokeWidth="13"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M58 68 H70 L76 56 L85 94 L91 80 H98"
          fill="none"
          stroke="#FFD23F"
          strokeWidth="7.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="100" cy="80" r="7" fill="#FFD23F" />
      </svg>
      <span className="wordmark">
        <span className="wordmark-the">the</span>
        <span className="wordmark-name">Resident</span>
      </span>
    </>
  );
}
