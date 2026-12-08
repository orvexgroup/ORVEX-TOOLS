interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'w-5 h-5' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="9" height="9" fill="currentColor" />
      <rect x="13" y="2" width="9" height="9" stroke="currentColor" strokeWidth="2" />
      <rect x="2" y="13" width="9" height="9" stroke="currentColor" strokeWidth="2" />
      <rect x="13" y="13" width="9" height="9" fill="currentColor" />
    </svg>
  );
}
