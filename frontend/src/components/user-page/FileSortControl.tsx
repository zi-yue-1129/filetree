import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowDownUp, CalendarDays, Check, HardDrive, Type } from 'lucide-react';
import { cn } from '../../lib/utils';
import { FILE_SORT_OPTIONS, type FileSortOrder } from '../../utils/fileSort';
import { FLOATING_BUTTON_CLASS } from './mobileChromeLayout';

interface FileSortControlProps {
  value: FileSortOrder;
  onChange: (value: FileSortOrder) => void;
}

const GROUPS = [
  { label: '名稱', icon: Type, choices: [['name-asc', 'A → Z'], ['name-desc', 'Z → A']] },
  { label: '上傳日期', icon: CalendarDays, choices: [['date-desc', '新到舊'], ['date-asc', '舊到新']] },
  { label: '檔案大小', icon: HardDrive, choices: [['size-desc', '大到小'], ['size-asc', '小到大']] },
] as const;

export function FileSortControl({ value, onChange }: FileSortControlProps) {
  const popupId = useId();
  const headingId = useId();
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
          <div className="mt-2.5 space-y-2.5">
            {GROUPS.map(({ label, icon: Icon, choices }) => (
              <div key={label} role="group" aria-label={label}>
                <div className="mb-1 flex items-center gap-1.5 px-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                  <Icon className="size-3.5" aria-hidden="true" />
                  {label}
                </div>
                <div className="grid grid-cols-2 gap-1">
                  {choices.map(([order, chipLabel]) => {
                    const selected = order === value;
                    const accessibleLabel = FILE_SORT_OPTIONS.find((option) => option.value === order)?.label;
                    return (
                      <button
                        key={order}
                        type="button"
                        aria-label={accessibleLabel}
                        aria-pressed={selected}
                        onClick={() => {
                          onChange(order);
                          setOpen(false);
                          trigger.current?.focus({ preventScroll: true });
                        }}
                        className={cn(
                          'flex min-h-11 items-center justify-center gap-1.5 rounded-lg border px-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-cyan-500 lg:min-h-9',
                          selected
                            ? 'border-cyan-700/20 bg-cyan-50 text-cyan-800 dark:border-cyan-300/30 dark:bg-cyan-400/12 dark:text-cyan-200'
                            : 'border-transparent bg-slate-50 text-slate-700 hover:bg-slate-100 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10',
                        )}
                      >
                        {selected && <Check className="size-3.5" aria-hidden="true" />}
                        {chipLabel}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
