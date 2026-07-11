"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { DataTable, type Column } from "@/components/admin/DataTable"
import { ConfirmDialog } from "@/components/admin/ConfirmDialog"
import { Plus, Search, Edit, Trash2 } from "lucide-react"
import { getToken } from "@/hooks/use-auth"
import { toast } from "sonner"

type NewsItem = { id: string; title: string; slug: string; status: string; isTop: boolean; viewCount: number; publishedAt?: string; category?: { name: string } }

export default function AdminNewsPage() {
  const router = useRouter()
  const [data, setData] = useState<NewsItem[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const token = getToken()
      const params = new URLSearchParams({ page: String(page), pageSize: "15", search, sortBy: "createdAt", sortOrder: "desc" })
      const res = await fetch(`/api/admin/news?${params}`, { headers: { Authorization: `Bearer ${token}` } })
      const json = await res.json()
      if (json.success) { setData(json.data.data); setTotal(json.data.total) }
    } catch { /* */ } finally { setLoading(false) }
  }, [page, search])

  useEffect(() => { fetchData() }, [fetchData])

  const handleDelete = async () => {
    if (!deleteId) return
    try {
      const token = getToken()
      const res = await fetch(`/api/admin/news/${deleteId}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } })
      const json = await res.json()
      if (json.success) { toast.success("已删除"); fetchData() } else { toast.error(json.message) }
    } catch { toast.error("网络错误") } finally { setDeleteId(null) }
  }

  const columns: Column<NewsItem>[] = [
    { key: "title", header: "标题", sortable: true, cell: (n) => <span className="font-medium">{n.title}</span> },
    { key: "status", header: "状态", cell: (n) => (
      <Badge variant={n.status === "PUBLISHED" ? "default" : n.status === "DRAFT" ? "secondary" : "outline"}>
        {n.status === "PUBLISHED" ? "已发布" : n.status === "DRAFT" ? "草稿" : "已归档"}
      </Badge>
    )},
    { key: "isTop", header: "置顶", cell: (n) => n.isTop ? <Badge variant="secondary">置顶</Badge> : "-" },
    { key: "viewCount", header: "浏览", sortable: true },
    { key: "publishedAt", header: "发布时间", cell: (n) => n.publishedAt ? new Date(n.publishedAt).toLocaleDateString("zh-CN") : "-" },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold text-gray-900">新闻管理</h1><p className="text-gray-500 mt-1">管理新闻资讯内容</p></div>
        <Button onClick={() => router.push("/admin/news/new")}><Plus className="w-4 h-4 mr-2" />新增新闻</Button>
      </div>
      <div className="bg-white rounded-xl border p-6">
        <div className="mb-4 flex items-center gap-2">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input className="pl-9" placeholder="搜索新闻..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} />
          </div>
        </div>
        <DataTable columns={columns} data={data} total={total} page={page} pageSize={15} loading={loading} getRowKey={(n) => n.id}
          onPageChange={setPage}
          actions={(n) => (
            <>
              <Button variant="ghost" size="icon" onClick={() => router.push(`/admin/news/${n.id}`)}><Edit className="w-4 h-4" /></Button>
              <Button variant="ghost" size="icon" onClick={() => setDeleteId(n.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
            </>
          )}
        />
      </div>
      <ConfirmDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)} title="删除新闻" description="确定删除此新闻？" confirmText="删除" variant="destructive" onConfirm={handleDelete} />
    </div>
  )
}
