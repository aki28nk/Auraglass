type Props = { size?: number; className?: string; title?: string };

export function LogoMark({ size = 42, className, title = "AkiToolkit" }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label={title}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="lg-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--accent-2, #c9a8d8)" />
          <stop offset="100%" stopColor="var(--accent, #8b6fd6)" />
        </linearGradient>
        <linearGradient id="lg-shine" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0.15" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="18" fill="url(#lg-bg)" />
      <rect x="6" y="6" width="52" height="52" rx="15" fill="url(#lg-shine)" opacity="0.35" />
      {/* abstract A / spark mark */}
      <path d="M22 44 L30 20 L34 20 L42 44" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M26.5 36 L37.5 36" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="32" cy="16.5" r="2.4" fill="#fff" opacity="0.95" />
      <path d="M13 18 Q24 12 36 16" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
