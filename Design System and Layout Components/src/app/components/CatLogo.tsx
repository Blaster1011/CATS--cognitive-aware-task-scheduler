export function CatLogo({ size = 32, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Cat Head */}
      <ellipse cx="16" cy="18" rx="10" ry="9" fill="#6366f1" opacity="0.2" />
      <path
        d="M16 8C12 8 8 10 8 14C8 16 10 18 12 18C14 18 16 16 16 14C16 12 14 10 12 10C10 10 8 12 8 14C8 16 10 18 12 18"
        stroke="#6366f1"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      
      {/* Ears */}
      <path
        d="M8 20C8 18 10 16 12 16C14 16 16 18 16 20C16 22 14 24 12 24C10 24 8 22 8 20Z"
        fill="#6366f1"
      />
      <path
        d="M20 20C20 18 22 16 24 16C26 16 28 18 28 20C28 22 26 24 24 24C22 24 20 22 20 20Z"
        fill="#6366f1"
      />
      
      {/* Body */}
      <ellipse cx="16" cy="26" rx="6" ry="4" fill="#6366f1" opacity="0.3" />
      
      {/* Eyes */}
      <circle cx="10" cy="14" r="2" fill="#fbbf24" />
      <circle cx="22" cy="14" r="2" fill="#fbbf24" />
      <circle cx="10" cy="14" r="1" fill="#1e293b" />
      <circle cx="22" cy="14" r="1" fill="#1e293b" />
      
      {/* Nose */}
      <path
        d="M14 18C14 18 16 20 18 20C20 20 22 18 22 18"
        stroke="#6366f1"
        strokeWidth="2"
        strokeLinecap="round"
      />
      
      {/* Whiskers */}
      <line x1="6" y1="16" x2="10" y2="17" stroke="#6366f1" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="6" y1="20" x2="10" y2="20" stroke="#6366f1" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="26" y1="16" x2="22" y2="17" stroke="#6366f1" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="26" y1="20" x2="22" y2="20" stroke="#6366f1" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

