"use client"

import { ColumnDef, flexRender, getCoreRowModel, VisibilityState, getSortedRowModel, SortingState, useReactTable, Column } from "@tanstack/react-table"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { useDesignSystem } from "../provider/use-design-system.js"
import { FlexTableHeaderContext } from "./flex-table-context.js"
import { rowPositions, slideRows } from "../lib/attendanceSort.js"

/** Props of {@link FlexTable}. */
export interface FlexTableProps<TData, TValue> {
  /** Kept for compatibility. The table now has a single presentation. */
  variant?: "default" | "plain"
  /** TanStack column definitions. Set `meta: { numeric: true }` on a column to end-align it. */
  columns: ColumnDef<TData, TValue>[]
  /** Ids of columns that should start hidden. */
  hiddenColumns?: string[]
  /** Row data. */
  data: TData[]
  /** Called once with all columns after the table is created. */
  onInitialize?: (table: Column<TData>[]) => void
}

function isNumeric(meta: unknown): boolean {
  return Boolean((meta as { numeric?: boolean } | undefined)?.numeric)
}

/**
 * Lightweight sortable table built on TanStack Table.
 * Sorting cycles ascending, descending, then back to the original order.
 * Renders a localized empty row when data is empty.
 *
 * @param props - Columns, data and optional hidden columns / init callback.
 * @returns The rendered table.
 */
export function FlexTable<TData, TValue>({ columns, data, hiddenColumns, onInitialize }: FlexTableProps<TData, TValue>) {
  const { labels } = useDesignSystem()
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const tbodyRef = useRef<HTMLTableSectionElement>(null)
  const beforeRef = useRef<Map<HTMLTableRowElement, number> | null>(null)

  const table = useReactTable({
    data: data ?? [],
    columns: columns,
    defaultColumn: { sortUndefined: "last" },
    getCoreRowModel: getCoreRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    sortDescFirst: false,
    enableMultiSort: false,
    onColumnVisibilityChange: (updater) => {
      const next = typeof updater === "function" ? updater(columnVisibility) : updater
      setColumnVisibility(next)
      // A hidden column can no longer be the sorted one.
      setSorting((prev) => prev.filter((s) => next[s.id] !== false))
    },
    state: { sorting, columnVisibility },
  })

  useEffect(() => {

    const allColumns = table.getAllColumns();

    allColumns.forEach(c => {
      if (hiddenColumns?.includes(c.id)) {
        c.toggleVisibility(false)
      }
    })

    if (onInitialize) onInitialize(allColumns);
  }, [hiddenColumns, onInitialize, table])

  // Slide the rows to their new places after a header click only.
  useLayoutEffect(() => {
    if (beforeRef.current && tbodyRef.current) slideRows(tbodyRef.current, beforeRef.current)
    beforeRef.current = null
  }, [sorting])

  const sortBy = (column: Column<TData, unknown>) => {
    if (tbodyRef.current) beforeRef.current = rowPositions(tbodyRef.current)
    column.toggleSorting(undefined, false)
  }

  return (
    <div className="att">
      <div className="att-panel">
        <table>
          <thead>
            {table.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map(header => {
                  const column = header.column
                  const sorted = column.getIsSorted()
                  const numeric = isNumeric(column.columnDef.meta)
                  const label = header.isPlaceholder ? null : flexRender(column.columnDef.header, header.getContext())

                  if (!column.getCanSort()) {
                    return (
                      <th key={header.id} scope="col" className={numeric ? "num" : undefined}>
                        <span><b>{label}</b></span>
                      </th>
                    )
                  }

                  return (
                    <th
                      key={header.id}
                      scope="col"
                      className={numeric ? "num" : undefined}
                      aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined}
                    >
                      <button type="button" onClick={() => sortBy(column)}>
                        <FlexTableHeaderContext.Provider value={true}>{label}</FlexTableHeaderContext.Provider>
                        <svg className="arrows" viewBox="0 0 9 14" aria-hidden="true"><path className="up" d="M4.5 0.8 8.3 5.6H.7z" /><path className="down" d="M4.5 13.2.7 8.4h7.6z" /></svg>
                      </button>
                    </th>
                  )
                })}
              </tr>
            ))}
          </thead>
          <tbody ref={tbodyRef}>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <tr key={row.id} data-state={row.getIsSelected() ? "selected" : undefined}>
                  {row.getVisibleCells().map(cell => {
                    const classes = [
                      isNumeric(cell.column.columnDef.meta) ? "num" : "",
                      cell.column.getIsSorted() ? "sorted" : "",
                    ].filter(Boolean).join(" ")
                    return (
                      <td key={cell.id} className={classes || undefined}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    )
                  })}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={table.getVisibleLeafColumns().length || columns.length} className="none">
                  {labels.noResults}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
