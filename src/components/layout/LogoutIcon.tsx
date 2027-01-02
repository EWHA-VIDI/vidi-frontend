type LogoutIconProps = {
  className?: string
}

// lucide의 LogOut은 화살표 방향과 선 굵기가 피그마와 달라 피그마 아이콘을 옮긴다.
export function LogoutIcon({ className }: LogoutIconProps) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M10 2.66667H12C12.3536 2.66667 12.6928 2.80714 12.9428 3.05719C13.1929 3.30724 13.3333 3.64638 13.3333 4V12C13.3333 12.3536 13.1929 12.6928 12.9428 12.9428C12.6928 13.1929 12.3536 13.3333 12 13.3333H10M6.66667 4.66667L3.33333 8L6.66667 11.3333M3.33333 8H10.6667" />
    </svg>
  )
}
