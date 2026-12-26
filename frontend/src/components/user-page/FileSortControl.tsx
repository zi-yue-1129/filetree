import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowDownUp, ArrowUp, CalendarDays, Check, HardDrive, Type } from 'lucide-react';
import { cn } from '../../lib/utils';
import type { FileSortOrder } from '../../utils/fileSort';
import { FLOATING_BUTTON_CLASS } from './mobileChromeLayout';

interface FileSortControlProps {
  value: FileSortOrder;
  onChange: (value: FileSortOrder) => void;
}

const FIELDS = [
  { id: 'name', label: '名稱', icon: Type, direction: { asc: 'A → Z', desc: 'Z → A' } },
  { id: 'date', label: '上傳日期', icon: CalendarDays, direction: { asc: '舊到新', desc: '新到舊' } },
  { id: 'size', label: '檔案大小', icon: HardDrive, direction: { asc: '小到大', desc: '大到小' } },
] as const;

export function FileSortControl({ value, onChange }: FileSortControlProps) {
  const popupId = useId();
  const headingId = useId();
  const directionId = useId();
  const field = FIELDS.find(({ id }) => value.startsWith(id)) ?? FIELDS[0];
  const direction = value.endsWith('-desc') ? 'desc' : 'asc';
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ left: 12, top: 0, width: 0, maxHeight: 0 });

  useLayoutEffect(() => {
    if (!open) return;
    const updatePosition = () => {
      const rect = trigger.current?.getBoundingClientRect();
      if (!rect) return;
      const width = Math.min(288, window.innerWidth - 24);
      const top = Math.max(12, rect.bottom + 10);
      const left = Math.max(12, Math.min(rect.right - width, window.innerWidth - width - 12));
      setPosition({ left, top, width, maxHeight: Math.max(0, window.innerHeight - top - 12) });
    };
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus({ preventScroll: true });
    const handleOutside = (event: PointerEvent | FocusEvent) => {
      const target = event.target;
      if (target instanceof Node && !panel.current?.contains(target) && !trigger.current?.contains(target)) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
        trigger.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener('pointerdown', handleOutside, true);
    document.addEventListener('focusin', handleOutside);
    document.addEventListener('keydown', handleEscape, true);
    return () => {
      document.removeEventListener('pointerdown', handleOutside, true);
      document.removeEventListener('focusin', handleOutside);
      document.removeEventListener('keydown', handleEscape, true);
    };
  }, [open]);

  return (
    <>
      <button
        ref={trigger}
        type="button"
        data-testid="file-sort-control"
        aria-label="檔案排序"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? popupId : undefined}
        title="檔案排序"
        onClick={() => setOpen(!open)}
        className={cn(
          FLOATING_BUTTON_CLASS,
          'lg:h-10 lg:w-10 lg:rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500',
          (open || value !== 'name-asc') && 'border-cyan-500/35 text-cyan-700 dark:text-cyan-300',
        )}
      >
        <ArrowDownUp className="size-4" aria-hidden="true" />
      </button>
      {open && createPortal(
        <div
          ref={panel}
          id={popupId}
          role="dialog"
          aria-labelledby={headingId}
          style={{ ...position, zIndex: 9999 }}
          className="fixed overflow-y-auto overscroll-contain rounded-2xl border border-slate-200 bg-white p-3 text-slate-900 shadow-xl shadow-slate-900/15 dark:border-white/12 dark:bg-[#191824] dark:text-slate-100 dark:shadow-black/50"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex items-center gap-2 border-b border-slate-100 px-1 pb-2.5 dark:border-white/8">
            <ArrowDownUp className="size-4 text-cyan-700 dark:text-cyan-300" aria-hidden="true" />
            <h2 id={headingId} className="text-sm font-semibold tracking-wide">檔案排序</h2>
          </div>
          <div role="group" aria-label="排序依據" className="mt-2 space-y-0.5">
            {FIELDS.map(({ id, label, icon: Icon }) => {
              const selected = id === field.id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onChange(`${id}-${direction}`)}
                  className={cn(
                    'flex min-h-11 w-full items-center gap-2.5 rounded-lg border px-3 text-left text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-cyan-500 lg:min-h-9',
                    selected
                      ? 'border-cyan-700/20 bg-cyan-50 text-cyan-800 dark:border-cyan-300/30 dark:bg-cyan-400/12 dark:text-cyan-200'
                      : 'border-transparent text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10',
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  <span className="flex-1">{label}</span>
                  {selected && <Check className="size-4" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
          <div className="mt-2 border-t border-slate-100 pt-2 dark:border-white/8">
            <button
              type="button"
              aria-label="切換排序方向"
              aria-describedby={directionId}
              onClick={() => onChange(`${field.id}-${direction === 'asc' ? 'desc' : 'asc'}`)}
              className="flex min-h-11 w-full items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 text-left text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-cyan-500 lg:min-h-9 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <span className="flex-1">排序方向</span>
              <span id={directionId} aria-live="polite">{field.direction[direction]}</span>
              <ArrowUp
                className={cn('size-3.5 text-cyan-700 transition-transform motion-reduce:transition-none dark:text-cyan-300', direction === 'desc' && 'rotate-180')}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
