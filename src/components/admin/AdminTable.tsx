"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { EmptyState, Input, Skeleton } from "@/components/ui/primitives";

export function AdminTable<T>({
  rows,
  columns,
  searchPlaceholder = "Search…",
  filterFn,
  filters,
  actions,
  emptyTitle = "No records yet",
  emptyDescription = "Add your first entry to get started.",
  loading = false,
  pageSize = 10,
  keyFn,
}: {
  rows: T[];
  columns: Array<{
    header: string;
    cell: (row: T) => ReactNode;
    className?: string;
  }>;
  searchPlaceholder?: string;
  filterFn?: (row: T, query: string) => boolean;
  filters?: ReactNode;
  actions?: ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  loading?: boolean;
  pageSize?: number;
  keyFn: (row: T) => string;
}) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);

  const filtered =
    query.trim() && filterFn
      ? rows.filter((row) => filterFn(row, query.trim().toLowerCase()))
      : rows;

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);
  const visible = filtered.slice(safePage * pageSize, (safePage + 1) * pageSize);

  return (
    <div className="overflow-hidden rounded-2xl border border-token bg-surface-solid shadow-sm">
      <div className="flex flex-wrap items-center gap-3 border-b border-token p-4">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
          <Input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
            placeholder={searchPlaceholder}
            className="pl-9"
          />
        </div>
        {filters}
        {actions}
      </div>

      {loading ? (
        <div className="space-y-3 p-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="p-5">
          <EmptyState title={emptyTitle} description={emptyDescription} />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-token bg-[var(--bg-alt)]/60 text-[11px] font-semibold tracking-[0.1em] text-subtle uppercase">
                {columns.map((column) => (
                  <th
                    key={column.header}
                    className={`px-4 py-3 whitespace-nowrap ${column.className ?? ""}`}
                  >
                    {column.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {visible.map((row) => (
                <tr
                  key={keyFn(row)}
                  className="transition-colors hover:bg-[var(--bg-alt)]/50"
                >
                  {columns.map((column) => (
                    <td
                      key={column.header}
                      className={`px-4 py-3.5 align-middle ${column.className ?? ""}`}
                    >
                      {column.cell(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {filtered.length > pageSize && (
        <div className="flex items-center justify-between border-t border-token px-4 py-3 text-xs text-subtle">
          <span>
            Showing {safePage * pageSize + 1}–
            {Math.min((safePage + 1) * pageSize, filtered.length)} of{" "}
            {filtered.length}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage === 0}
              onClick={() => setPage((prev) => Math.max(0, prev - 1))}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-token disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-2 font-mono">
              {safePage + 1} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages - 1}
              onClick={() => setPage((prev) => prev + 1)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-token disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
