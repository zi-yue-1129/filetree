import { ArrowDownUp } from 'lucide-react';
import { cn } from '../../lib/utils';
import { FILE_SORT_OPTIONS, type FileSortOrder } from '../../utils/fileSort';
import { FLOATING_BUTTON_CLASS } from './mobileChromeLayout';

interface FileSortControlProps {
  value: FileSortOrder;
  onChange: (value: FileSortOrder) => void;
}

/** A native picker keeps the same six choices usable on a phone, by keyboard, and by touch. */
export function FileSortControl({ value, onChange }: FileSortControlProps) {
  return (
    <div
      data-testid="file-sort-control"
      className={cn(
        FLOATING_BUTTON_CLASS,
        'relative focus-within:ring-2 focus-within:ring-cyan-500 lg:h-10 lg:w-10 lg:rounded-xl',
      )}
      title="檔案排序"
    >
      <ArrowDownUp className="h-4 w-4 pointer-events-none" aria-hidden="true" />
      <select
        aria-label="檔案排序"
        className="absolute -inset-px size-[calc(100%+2px)] cursor-pointer appearance-none bg-transparent text-transparent"
        value={value}
        onChange={(event) => {
          const next = FILE_SORT_OPTIONS.find((option) => option.value === event.currentTarget.value);
          if (next) onChange(next.value);
        }}
      >
        {FILE_SORT_OPTIONS.map((option) => (
          <option className="bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100" key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </div>
  );
}
