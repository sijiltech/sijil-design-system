export interface SortState {
  key: string | null;
  dir: 1 | -1 | 0;
}

export function nextSort(sort: SortState, key: string): SortState {
  if (sort.key !== key) return { key, dir: 1 };
  if (sort.dir === 1) return { key, dir: -1 };
  return { key: null, dir: 0 };
}

export function sortRows<T>(
  rows: T[],
  sort: SortState,
  getSortValue: (row: T, key: string | null) => string | number | null | undefined,
  locale: string,
): T[] {
  if (!sort.dir) return rows;
  return rows
    .map((row, index) => ({ row, index, value: getSortValue(row, sort.key) }))
    .sort((a, b) => {
      const aEmpty = a.value == null;
      const bEmpty = b.value == null;
      if (aEmpty || bEmpty) return Number(aEmpty) - Number(bEmpty) || a.index - b.index;
      const diff = typeof a.value === 'string'
        ? a.value.localeCompare(b.value as string, locale)
        : (a.value as number) - (b.value as number);
      return sort.dir * diff || a.index - b.index;
    })
    .map((item) => item.row);
}

// "9:05" -> 545, "-0:32" -> -32, empty -> null
export function toMinutes(text: string | null | undefined): number | null {
  if (text == null || text === '') return null;
  const clean = String(text).trim().replace('−', '-');
  const negative = clean.startsWith('-');
  const [hours, minutes] = clean.replace(/^[+-]/, '').split(':').map(Number);
  const total = hours * 60 + (minutes || 0);
  return negative ? -total : total;
}

export function rowPositions(tbody: HTMLTableSectionElement): Map<HTMLTableRowElement, number> {
  return new Map([...tbody.rows].map((tr) => [tr, tr.offsetTop]));
}

export function slideRows(tbody: HTMLTableSectionElement, before: Map<HTMLTableRowElement, number>): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (const tr of tbody.rows) {
    if (!before.has(tr)) continue;
    const distance = (before.get(tr) as number) - tr.offsetTop;
    if (distance) {
      tr.animate(
        [{ transform: `translateY(${distance}px)` }, { transform: 'none' }],
        { duration: 280, easing: 'cubic-bezier(.2,.8,.2,1)' }
      );
    }
  }
}
