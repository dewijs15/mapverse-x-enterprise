import { useId } from 'react';
import { cn } from '../lib/format';

export function BrandMark({ size = 36, className }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={cn('shrink-0', className)} aria-hidden>
      <defs>
        <linearGradient id={`bg-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#12325d" />
          <stop offset="1" stopColor="#060f1e" />
        </linearGradient>
        <linearGradient id={`line-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9bd7ff" />
          <stop offset=".55" stopColor="#4c9bff" />
          <stop offset="1" stopColor="#27d3e0" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#bg-${id})`} />
      <rect x="0.75" y="0.75" width="62.5" height="62.5" rx="15.25" fill="none" stroke="rgba(150,200,255,.22)" strokeWidth="1.5" />
      <circle cx="29" cy="33" r="17" fill="none" stroke={`url(#line-${id})`} strokeWidth="2.7" />
      <ellipse cx="29" cy="33" rx="7.8" ry="17" fill="none" stroke={`url(#line-${id})`} strokeWidth="1.9" opacity=".9" />
      <path d="M12 33h34M15.5 24h27M15.5 42h27" stroke="#7cc4ff" strokeWidth="1.7" fill="none" opacity=".75" />
      <path d="M44.8 6.6 56 28.6l-10.4-3.6-5.2 10.2 1.9-13.5-9.9-2.1z" fill="#fff" />
      <path d="m44.8 6.6 2.8 16.1-4.9-1.9 1.9-13.5-9.9-2.1z" fill="#9ed4ff" />
    </svg>
  );
}

export function BrandLogo({ collapsed = false, size = 34, className }: { collapsed?: boolean; size?: number; className?: string }) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <BrandMark size={size} />
      {!collapsed && (
        <div className="flex min-w-0 flex-col leading-none">
          <div className="flex items-center gap-1.5">
            <span className="font-display text-[16px] font-bold tracking-[0.02em] text-[var(--text)]">MAPVERSE</span>
            <span className="rounded-[5px] bg-gradient-to-br from-[#59a6ff] to-[#27d3e0] px-[5px] py-[2px] font-display text-[11px] font-bold leading-none text-[#061225]">X</span>
          </div>
          <span className="mt-[5px] text-[8px] font-semibold uppercase tracking-[0.24em] text-[var(--text-faint)]">Enterprise</span>
        </div>
      )}
    </div>
  );
}
