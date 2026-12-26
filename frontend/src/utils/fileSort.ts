export const FILE_SORT_OPTIONS = [
  { value: 'name-asc', label: '名稱：升冪' },
  { value: 'name-desc', label: '名稱：降冪' },
  { value: 'date-desc', label: '上傳日期：新到舊' },
  { value: 'date-asc', label: '上傳日期：舊到新' },
  { value: 'size-desc', label: '檔案大小：大到小' },
  { value: 'size-asc', label: '檔案大小：小到大' },
] as const;

export type FileSortOrder = (typeof FILE_SORT_OPTIONS)[number]['value'];

interface SortableFile {
  name: string;
  size_bytes: number;
  created?: string;
}

const filenameCollator = new Intl.Collator('zh-Hant', { numeric: true, sensitivity: 'base' });

function compareNames(a: string, b: string): number {
  return filenameCollator.compare(a, b) || (a < b ? -1 : a > b ? 1 : 0);
}

/** The API supplies upload times as fixed-width local YYYY-MM-DD HH:mm:ss.
 * Compare them directly instead of implicitly parsing them in the viewer's time zone.
 */
function compareUploadDates(a: string | undefined, b: string | undefined, direction: number): number {
  if (!a || !b) return a ? -1 : b ? 1 : 0;
  return (a < b ? -1 : a > b ? 1 : 0) * direction;
}

/** Return a sorted copy so the dashboard response and file identity stay unchanged. */
export function sortFiles<T extends SortableFile>(files: readonly T[], order: FileSortOrder): T[] {
  return [...files].sort((a, b) => {
    switch (order) {
      case 'name-asc':
        return compareNames(a.name, b.name);
      case 'name-desc':
        return compareNames(b.name, a.name);
      case 'date-asc':
      case 'date-desc':
        return compareUploadDates(a.created, b.created, order === 'date-asc' ? 1 : -1) || compareNames(a.name, b.name);
      case 'size-asc':
      case 'size-desc':
        return (order === 'size-asc' ? a.size_bytes - b.size_bytes : b.size_bytes - a.size_bytes) || compareNames(a.name, b.name);
    }
  });
}
