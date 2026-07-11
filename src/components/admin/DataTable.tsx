"use client"

import { useState } from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Skeleton } from "@/components/ui/skeleton"
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination"
import { ChevronUp, ChevronDown } from "lucide-react"

export type Column<T> = {
  key: string
  header: string
  sortable?: boolean
  cell?: (item: T) => React.ReactNode
  className?: string
}

type DataTableProps<T> = {
  columns: Column<T>[]
  data: T[]
  total: number
  page: number
  pageSize: number
  loading?: boolean
  selectable?: boolean
  onSelectChange?: (selected: T[]) => void
  onSort?: (key: string, order: "asc" | "desc") => void
  onPageChange?: (page: number) => void
  getRowKey: (item: T) => string | number
  actions?: (item: T) => React.ReactNode
}

export function DataTable<T>({
  columns,
  data,
  total,
  page,
  pageSize,
  loading = false,
  selectable = false,
  onSelectChange,
  onSort,
  onPageChange,
  getRowKey,
  actions,
}: DataTableProps<T>) {
  const [selected, setSelected] = useState<Set<string | number>>(new Set())
  const [sortKey, setSortKey] = useState<string | null>(null)
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")

  const totalPages = Math.ceil(total / pageSize)

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const all = new Set(data.map(getRowKey))
      setSelected(all)
      onSelectChange?.(data)
    } else {
      setSelected(new Set())
      onSelectChange?.([])
    }
  }

  const handleSelect = (item: T, checked: boolean) => {
    const key = getRowKey(item)
    const next = new Set(selected)
    if (checked) next.add(key)
    else next.delete(key)
    setSelected(next)
    onSelectChange?.(data.filter((d) => next.has(getRowKey(d))))
  }

  const handleSort = (key: string) => {
    const newOrder = sortKey === key && sortOrder === "asc" ? "desc" : "asc"
    setSortKey(key)
    setSortOrder(newOrder)
    onSort?.(key, newOrder)
  }

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    )
  }

  return (
    <div>
      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              {selectable && (
                <TableHead className="w-10">
                  <Checkbox
                    checked={selected.size === data.length && data.length > 0}
                    onCheckedChange={handleSelectAll}
                  />
                </TableHead>
              )}
              {columns.map((col) => (
                <TableHead key={col.key} className={col.className}>
                  {col.sortable ? (
                    <button
                      className="flex items-center gap-1 hover:text-blue-600 transition-colors"
                      onClick={() => handleSort(col.key)}
                    >
                      {col.header}
                      {sortKey === col.key && (
                        sortOrder === "asc" ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
                      )}
                    </button>
                  ) : (
                    col.header
                  )}
                </TableHead>
              ))}
              {actions && <TableHead className="text-right w-[120px]">操作</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length + (selectable ? 1 : 0) + (actions ? 1 : 0)}
                  className="text-center py-12 text-gray-500"
                >
                  暂无数据
                </TableCell>
              </TableRow>
            ) : (
              data.map((item) => (
                <TableRow key={getRowKey(item)}>
                  {selectable && (
                    <TableCell>
                      <Checkbox
                        checked={selected.has(getRowKey(item))}
                        onCheckedChange={(c) => handleSelect(item, !!c)}
                      />
                    </TableCell>
                  )}
                  {columns.map((col) => (
                    <TableCell key={col.key} className={col.className}>
                      {col.cell ? col.cell(item) : String((item as any)[col.key] ?? "")}
                    </TableCell>
                  ))}
                  {actions && (
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">{actions(item)}</div>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
          <span>共 {total} 条，第 {page}/{totalPages} 页</span>
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => onPageChange?.(Math.max(1, page - 1))}
                  className={page <= 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                />
              </PaginationItem>
              {Array.from({ length: Math.min(totalPages, 7) }).map((_, i) => {
                const p = i + 1
                return (
                  <PaginationItem key={p}>
                    <PaginationLink isActive={p === page} onClick={() => onPageChange?.(p)}>
                      {p}
                    </PaginationLink>
                  </PaginationItem>
                )
              })}
              <PaginationItem>
                <PaginationNext
                  onClick={() => onPageChange?.(Math.min(totalPages, page + 1))}
                  className={page >= totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  )
}
