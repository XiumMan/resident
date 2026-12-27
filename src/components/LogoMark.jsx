export function LogoMark() {
  return (
    <>
      <svg className="res-logo" viewBox="0 0 128 128" width="29" height="29" aria-hidden="true">
        <defs>
          <linearGradient id="resCircle" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#152847" />
            <stop offset="1" stopColor="#244576" />
          </linearGradient>
        </defs>
        <circle cx="64" cy="64" r="60" fill="url(#resCircle)" />
        <circle cx="64" cy="64" r="58.5" fill="none" stroke="#FFFFFF" strokeOpacity="0.15" strokeWidth="2" />
        <path
          d="M 64 30 A 34 34 0 1 1 30 64"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <circle cx="40" cy="40" r="7.5" fill="#F25573" />
        <path
          d="M 64 51 V 77 M 51 64 H 77"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="8.5"
          strokeLinecap="round"
        />
      </svg>
      <span className="wordmark">
        <span className="wordmark-the">the</span>
        <span className="wordmark-name">Resident</span>
      </span>
    </>
  );
}
