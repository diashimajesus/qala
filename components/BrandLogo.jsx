export default function BrandLogo({ compact = false }) {
  return (
    <span className={`brand-logo ${compact ? 'brand-logo-compact' : ''}`} aria-label="QALA">
      <svg viewBox="0 0 44 44" role="img" aria-hidden="true">
        <defs>
          <linearGradient id="qala-logo-gradient" x1="5" y1="4" x2="38" y2="39" gradientUnits="userSpaceOnUse">
            <stop stopColor="#19C7B4" />
            <stop offset="0.48" stopColor="#2B7AF3" />
            <stop offset="1" stopColor="#1958D6" />
          </linearGradient>
        </defs>
        <circle cx="20.5" cy="20.5" r="13.5" fill="none" stroke="url(#qala-logo-gradient)" strokeWidth="7" />
        <path d="M28.5 29 38 38" stroke="#1F67E8" strokeWidth="7" strokeLinecap="round" />
        <circle cx="20.5" cy="20.5" r="4.4" fill="#fff" opacity=".98" />
      </svg>
      {!compact && <span className="brand-wordmark">QALA</span>}
    </span>
  );
}
