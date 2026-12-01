export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 70 70"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="35"
        cy="35"
        r="31"
        stroke="currentColor"
        strokeOpacity=".45"
        strokeWidth="1.2"
      />
      <path
        d="M35 3 44 26 67 35 44 44 35 67 26 44 3 35 26 26Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M35 14 41 35 35 56 29 35Z" fill="currentColor" />
      <circle cx="35" cy="35" r="3" fill="var(--sa-bg, #f7f6f0)" />
    </svg>
  );
}
