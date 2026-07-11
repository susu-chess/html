"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { DataTable, type Column } from "@/components/admin/DataTable"
import { ConfirmDialog } from "@/components/admin/ConfirmDialog"
import { Plus, Search, Edit, Trash2, Eye, GripVertical } from "lucide-react"
import { getToken } from "@/hooks/use-auth"
import { toast } from "sonner"

type Product = {
  id: string
  name: string
  type: string
  model?: string
  isActive: boolean
  viewCount: number
  updatedAt: string
  slug: string
}

export default function AdminProductsPage() {
  const router = useRouter()
  const [data, setData] = useState<Product[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const token = getToken()
      const params = new URLSearchParams({ page: String(page), pageSize: "15", search, sortBy: "createdAt", sortOrder: "desc" })
      const type = new URLSearchParams(window.location.search).get("type")
      if (type) params.set("type", type)

      const res = await fetch(`/api/admin/products?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const json = await res.json()
      if (json.success) {
        setData(json.data.data)
        setTotal(json.data.total)
      }
    } catch { /* ignore */ }
    finally { setLoading(false) }
  }, [page, search])

  useEffect(() => { fetchData() }, [fetchData])

  const handleDelete = async () => {
    if (!deleteId) return
    setDeleting(true)
    try {
      const token = getToken()
      const res = await fetch(`/api/admin/products/${deleteId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
      const json = await res.json()
      if (json.success) {
        toast.success("删除成功")
        fetchData()
      } else {
        toast.error(json.message || "删除失败")
      }
    } catch {
      toast.error("网络错误")
    } finally {
      setDeleting(false)
      setDeleteId(null)
    }
  }

  const columns: Column<Product>[] = [
    { key: "name", header: "产品名称", sortable: true, cell: (p) => <span className="font-medium">{p.name}</span> },
    { key: "type", header: "类型", cell: (p) => (
      <Badge variant={p.type === "WINDOW_CLEANER" ? "default" : "secondary"}>
        {p.type === "WINDOW_CLEANER" ? "擦窗机" : "除草机"}
      </Badge>
    )},
    { key: "model", header: "型号" },
    { key: "isActive", header: "状态", cell: (p) => (
      <Badge variant={p.isActive ? "default" : "outline"}>{p.isActive ? "上架" : "下架"}</Badge>
    )},
    { key: "viewCount", header: "浏览", sortable: true },
    { key: "updatedAt", header: "更新时间", cell: (p) => new Date(p.updatedAt).toLocaleDateString("zh-CN") },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">产品管理</h1>
          <p className="text-gray-500 mt-1">管理您的智能擦窗机和除草机产品</p>
        </div>
        <Button onClick={() => router.push("/admin/products/new")}>
          <Plus className="w-4 h-4 mr-2" />新增产品
        </Button>
      </div>

      <div className="bg-white rounded-xl border p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="搜索产品名称..."
              className="pl-9"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            />
          </div>
        </div>

        <DataTable
          columns={columns}
          data={data}
          total={total}
          page={page}
          pageSize={15}
          loading={loading}
          getRowKey={(p) => p.id}
          onSort={(key, order) => { /* sort handled server side */ }}
          onPageChange={setPage}
          actions={(p) => (
            <>
              <Button variant="ghost" size="icon" onClick={() => router.push(`/products/${p.slug}`)} title="查看">
                <Eye className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => router.push(`/admin/products/${p.id}`)} title="编辑">
                <Edit className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => setDeleteId(p.id)} title="删除">
                <Trash2 className="w-4 h-4 text-red-500" />
              </Button>
            </>
          )}
        />
      </div>

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={() => setDeleteId(null)}
        title="删除产品"
        description="确定要删除此产品吗？删除后可以在数据库中恢复。"
        confirmText="删除"
        variant="destructive"
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  )
}
