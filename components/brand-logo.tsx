type BrandMarkProps = {
  size?: number;
  animated?: boolean;
  className?: string;
  title?: string;
};

/**
 * Marque E-Bâtisseurs : monogramme architectural (toit, colonne, poutres)
 * sur fond encre avec filets or. Les identifiants de dégradé sont fixes :
 * les instances partagent le même dessin, donc la référence reste cohérente.
 */
export function BrandMark({ size = 40, animated = false, className = "", title = "Logo E-Bâtisseurs by ELECTRON" }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      role="img"
      aria-label={title}
      className={`brand-mark ${animated ? "brand-anim" : ""} ${className}`.trim()}
    >
      <defs>
        <linearGradient id="eb-gold" gradientUnits="userSpaceOnUse" x1="6" y1="6" x2="58" y2="58">
          <stop offset="0" stopColor="#f8e7b0" />
          <stop offset="0.42" stopColor="#d9b45f" />
          <stop offset="1" stopColor="#9a7420" />
        </linearGradient>
        <linearGradient id="eb-frame" gradientUnits="userSpaceOnUse" x1="3" y1="3" x2="50" y2="61">
          <stop offset="0" stopColor="#1b232c" />
          <stop offset="0.55" stopColor="#10151b" />
          <stop offset="1" stopColor="#090c10" />
        </linearGradient>
        <linearGradient id="eb-shine" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="22" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.22" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <clipPath id="eb-clip">
          <rect x="3" y="3" width="58" height="58" rx="15" />
        </clipPath>
      </defs>

      <g clipPath="url(#eb-clip)">
        <rect className="brand-frame" x="3" y="3" width="58" height="58" rx="15" fill="url(#eb-frame)" />
        <g className="brand-blueprint" stroke="url(#eb-gold)" strokeWidth="0.55" opacity="0.16">
          <path d="M3 19h58M3 32h58M3 45h58M19 3v58M32 3v58M45 3v58" />
        </g>
        <rect className="brand-shine" x="-26" y="3" width="22" height="58" fill="url(#eb-shine)" />
        <circle className="brand-orbit" cx="32" cy="32" r="27" fill="none" stroke="url(#eb-gold)" strokeWidth="0.7" strokeDasharray="1.5 5" opacity="0.55" />
      </g>

      <rect x="3" y="3" width="58" height="58" rx="15" fill="none" stroke="url(#eb-gold)" strokeWidth="1.3" />

      <path className="brand-roof" d="M17.5 16.2 32 7.6l14.5 8.6" fill="none" stroke="url(#eb-gold)" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
      <path className="brand-column" d="M22 21.5v25.2" fill="none" stroke="url(#eb-gold)" strokeWidth="4.6" strokeLinecap="round" />
      <path className="brand-beam brand-beam-1" d="M24.2 22.4h22.6" fill="none" stroke="url(#eb-gold)" strokeWidth="4" strokeLinecap="round" />
      <path className="brand-beam brand-beam-2" d="M24.2 33.6h17.4" fill="none" stroke="url(#eb-gold)" strokeWidth="4" strokeLinecap="round" />
      <path className="brand-beam brand-beam-3" d="M24.2 44.8h22.6" fill="none" stroke="url(#eb-gold)" strokeWidth="4" strokeLinecap="round" />
      <circle className="brand-node" cx="48.4" cy="48.4" r="3.4" fill="#0d1117" stroke="url(#eb-gold)" strokeWidth="1.1" />
      <path className="brand-node" d="M46.8 48.4h3.2M48.4 46.8v3.2" fill="none" stroke="url(#eb-gold)" strokeWidth="0.9" strokeLinecap="round" />
    </svg>
  );
}

export function BrandLockup({ size = 36, className = "" }: { size?: number; className?: string }) {
  return (
    <span className={`notranslate flex items-center gap-2.5 ${className}`.trim()} translate="no">
      <BrandMark size={size} />
      <span className="hidden whitespace-nowrap leading-tight sm:block">
        <span className="block text-[15px] font-semibold tracking-tight">E-Bâtisseurs</span>
        <span className="block text-[10px] uppercase tracking-[0.18em]" style={{ color: "var(--text-faint)" }}>
          by ELECTRON
        </span>
      </span>
    </span>
  );
}
