export default function SourceLogo({ source, size = 24, withLabel = false, className = '' }) {
  const normalized = String(source || '').toLowerCase();
  let icon;
  let label = source;

  if (normalized.includes('instagram')) {
    label = 'Instagram';
    icon = (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <defs>
          <linearGradient id="ig" x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFB000" />
            <stop offset=".45" stopColor="#F02A7B" />
            <stop offset="1" stopColor="#7E32D4" />
          </linearGradient>
        </defs>
        <rect x="2.5" y="2.5" width="19" height="19" rx="6" fill="none" stroke="url(#ig)" strokeWidth="2.5" />
        <circle cx="12" cy="12" r="4.2" fill="none" stroke="url(#ig)" strokeWidth="2.5" />
        <circle cx="17.7" cy="6.4" r="1.35" fill="#F02A7B" />
      </svg>
    );
  } else if (normalized.includes('facebook')) {
    label = 'Facebook';
    icon = (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="11" fill="#1877F2" />
        <path d="M14.2 7.2h2V4.1c-.35-.05-1.55-.15-2.98-.15-2.94 0-4.95 1.79-4.95 5.08v2.83H5v3.48h3.27V24c.65.1 1.3.15 1.97.15.71 0 1.4-.06 2.08-.18v-8.63h3.05l.48-3.48h-3.53V9.38c0-1.01.27-1.7 1.88-1.7Z" fill="#fff" />
      </svg>
    );
  } else if (normalized.includes('109') || normalized.includes('ikomek')) {
    label = '109 iKomek';
    icon = (
      <svg viewBox="0 0 28 28" aria-hidden="true">
        <rect x="1" y="1" width="26" height="26" rx="7" fill="#0877D8" />
        <text x="14" y="18.2" textAnchor="middle" fontFamily="Inter, Arial, sans-serif" fontWeight="800" fontSize="10.5" fill="#fff">109</text>
      </svg>
    );
  } else if (normalized.includes('otinish') || normalized.includes('e-')) {
    label = 'e-Otinish';
    icon = (
      <svg viewBox="0 0 28 28" aria-hidden="true">
        <rect x="1" y="1" width="26" height="26" rx="7" fill="#19A64A" />
        <text x="14" y="19.1" textAnchor="middle" fontFamily="Inter, Arial, sans-serif" fontWeight="800" fontSize="17" fill="#fff">e</text>
      </svg>
    );
  } else {
    icon = (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="#EAF1FF" />
        <path d="M7 12h10M12 7v10" stroke="#3378F6" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <span className={`source-logo-wrap ${className}`}>
      <span className="source-logo" style={{ width: size, height: size }}>{icon}</span>
      {withLabel && <span className="source-logo-label">{label}</span>}
    </span>
  );
}
