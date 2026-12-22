export function Logo({ size = 34, text = true }: { size?: number; text?: boolean }) {
  return (
    <span className="logo">
      <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
        <defs>
          <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#EC4899" />
            <stop offset=".55" stopColor="#8B5CF6" />
            <stop offset="1" stopColor="#3B82F6" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="12" fill="url(#lg)" />
        <path d="M20 30s-9-5.4-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.6-9 12-9 12Z" fill="#fff" />
        <path d="M20 16v7M16.5 19.5h7" stroke="#8B5CF6" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
      {text && <b>Acolhe</b>}
    </span>
  );
}
