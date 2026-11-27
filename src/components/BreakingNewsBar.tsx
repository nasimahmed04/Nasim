import React from 'react';
import { Radio, Pencil } from 'lucide-react';
import { BreakingNewsItem, Language } from '../types/travel';

interface BreakingNewsBarProps {
  items: BreakingNewsItem[];
  lang: Language;
  onEditClick?: () => void;
}

export const BreakingNewsBar: React.FC<BreakingNewsBarProps> = ({
  items,
  lang,
  onEditClick,
}) => {
  const isBn = lang === 'bn';
  const activeItems = items.filter((item) => item.isActive && item.text.trim().length > 0);

  if (activeItems.length === 0) return null;

  const tickerText = activeItems.map((item) => item.text.trim()).join('   ★   ');

  const repeatedLine = Array.from({ length: 3 }, () => tickerText).join('   ★   ');
  const durationSeconds = Math.max(68, Math.round(repeatedLine.length * 0.24));

  return (
    <div
      className="w-full bg-slate-950/75 backdrop-blur-xs text-white border-b border-rose-500/45 shadow-xs relative z-20 no-print"
      role="region"
      aria-label={isBn ? 'ব্রেকিং' : 'Breaking'}
    >
      <div className="w-full px-2.5 sm:px-5 h-9 sm:h-10 flex items-center gap-2 sm:gap-3 overflow-hidden">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-600 text-white text-[11px] font-extrabold tracking-wide shrink-0 shadow-xs">
          <Radio className="w-3.5 h-3.5 animate-pulse" />
          <span>{isBn ? 'ব্রেকিং' : 'BREAKING'}</span>
        </div>

        <div className="flex-1 min-w-0 overflow-hidden relative">
          <div
            className="animate-breaking-ticker whitespace-nowrap text-xs sm:text-[13px] font-semibold text-amber-200"
            style={{ animationDuration: `${durationSeconds}s` }}
          >
            <span className="pr-14">{repeatedLine}</span>
            <span className="pr-14" aria-hidden="true">
              {repeatedLine}
            </span>
          </div>
        </div>

        {onEditClick && (
          <button
            type="button"
            onClick={onEditClick}
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/10 hover:bg-rose-600 text-amber-200 hover:text-white text-[10px] font-bold shrink-0 transition-colors cursor-pointer"
            title={isBn ? 'ব্রেকিং নিউজ ইডিট (এডমিন / ইমপ্লয়ি)' : 'Edit Breaking News'}
          >
            <Pencil className="w-3 h-3" />
            <span>{isBn ? 'ইডিট' : 'Edit'}</span>
          </button>
        )}
      </div>
    </div>
  );
};

