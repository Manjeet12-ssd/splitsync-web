interface SplitSyncLogoProps {
  compact?: boolean;
}

export function SplitSyncLogo({ compact = false }: SplitSyncLogoProps) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg viewBox="0 0 48 48" fill="none" className="h-7 w-7 shrink-0" aria-hidden="true">
        <rect width="48" height="48" rx="11" fill="#09090B" stroke="#27272A" strokeWidth="2.5" />
        <rect x="11" y="11" width="11" height="26" rx="2.8" fill="#6366F1" />
        <rect x="26" y="11" width="11" height="17" rx="2.8" fill="#F4F4F5" />
        <rect x="26" y="31" width="11" height="6" rx="2" fill="#22D3EE" />
        <path d="M20.5 24H27.5" stroke="#09090B" strokeWidth="3" strokeLinecap="round" />
        <path d="M21.5 24H26.5" stroke="#22D3EE" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      {!compact && (
        <span className="font-display text-[15px] font-bold tracking-tight text-[#09090B] dark:text-[#F4F4F5]">
          Split<span className="text-[#6366F1]">Sync</span>
        </span>
      )}
    </span>
  );
}
