"use client"

import { useState, useCallback, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { DataTable, type Column } from "@/components/admin/DataTable"
import { ConfirmDialog } from "@/components/admin/ConfirmDialog"
import { UploadZone } from "@/components/admin/UploadZone"
import { Plus, Edit, Trash2 } from "lucide-react"
import { getToken } from "@/hooks/use-auth"
import { toast } from "sonner"

type Banner = { id: string; title: string; imageUrl: string; position: string; sort: number; isActive: boolean }

export default function AdminBannersPage() {
  const [data, setData] = useState<Banner[]>([])
  const [loading, setLoading] = useState(true)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  // Form state
  const [form, setForm] = useState({ title: "", description: "", imageUrl: "", linkUrl: "", position: "HOME", sort: 0, isActive: true })
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const token = getToken()
      const res = await fetch("/api/admin/banners", { headers: { Authorization: `Bearer ${token}` } })
      const json = await res.json()
      if (json.success) setData(json.data)
    } catch { /* */ } finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title || !form.imageUrl) { toast.error("请填写标题和图片"); return }
    setSaving(true)
    try {
      const token = getToken()
      const url = editingId ? `/api/admin/banners/${editingId}` : "/api/admin/banners"
      const method = editingId ? "PUT" : "POST"
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(form) })
      const json = await res.json()
      if (json.success) {
        toast.success(editingId ? "已更新" : "已创建")
        setForm({ title: "", description: "", imageUrl: "", linkUrl: "", position: "HOME", sort: 0, isActive: true })
        setEditingId(null)
        fetchData()
      } else toast.error(json.message)
    } catch { toast.error("网络错误") } finally { setSaving(false) }
  }

  const startEdit = (b: Banner) => {
    setEditingId(b.id)
    setForm({ title: b.title, description: "", imageUrl: b.imageUrl, linkUrl: "", position: b.position, sort: b.sort, isActive: b.isActive })
  }

  const handleDelete = async () => {
    if (!deleteId) return
    try {
      const token = getToken()
      await fetch(`/api/admin/banners/${deleteId}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } })
      toast.success("已删除")
      fetchData()
    } catch { toast.error("删除失败") } finally { setDeleteId(null) }
  }

  const columns: Column<Banner>[] = [
    { key: "title", header: "标题", cell: (b) => <span className="font-medium">{b.title}</span> },
    { key: "imageUrl", header: "图片", cell: (b) => b.imageUrl ? <img src={b.imageUrl} className="w-16 h-10 object-cover rounded" alt="" /> : "-" },
    { key: "position", header: "位置", cell: (b) => <Badge variant="outline">{b.position}</Badge> },
    { key: "sort", header: "排序" },
    { key: "isActive", header: "状态", cell: (b) => <Badge variant={b.isActive ? "default" : "secondary"}>{b.isActive ? "启用" : "禁用"}</Badge> },
  ]

  return (
    <div>
      <div className="mb-6"><h1 className="text-2xl font-bold text-gray-900">Banner 管理</h1><p className="text-gray-500 mt-1">管理首页和页面轮播图</p></div>

      {/* Add/Edit Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-xl border p-6 mb-6 space-y-4">
        <h3 className="font-semibold">{editingId ? "编辑 Banner" : "新增 Banner"}</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>标题 *</Label>
            <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Banner 标题" />
          </div>
          <div>
            <Label>位置</Label>
            <select className="w-full h-10 rounded-md border px-3 bg-white" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })}>
              <option value="HOME">首页</option>
              <option value="PRODUCTS">产品页</option>
              <option value="DOWNLOADS">下载</option>
              <option value="NEWS">新闻</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>描述</Label>
            <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="描述文字" />
          </div>
          <div>
            <Label>链接</Label>
            <Input value={form.linkUrl} onChange={(e) => setForm({ ...form, linkUrl: e.target.value })} placeholder="/products/xxx" />
          </div>
        </div>
        <div>
          <Label>图片 *</Label>
          <UploadZone accept="image/*" dir="banners" value={form.imageUrl} onChange={(url) => setForm({ ...form, imageUrl: url })} className="max-w-xs" />
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Switch checked={form.isActive} onCheckedChange={(v) => setForm({ ...form, isActive: v })} /><Label>启用</Label>
          </div>
          <div>
            <Label className="mr-2">排序</Label>
            <Input type="number" className="w-20 inline-block" value={form.sort} onChange={(e) => setForm({ ...form, sort: parseInt(e.target.value) || 0 })} />
          </div>
          <Button type="submit" disabled={saving}>{saving ? "保存中..." : editingId ? "更新" : "新增"}</Button>
          {editingId && <Button variant="outline" type="button" onClick={() => { setEditingId(null); setForm({ title: "", description: "", imageUrl: "", linkUrl: "", position: "HOME", sort: 0, isActive: true }) }}>取消</Button>}
        </div>
      </form>

      {/* List */}
      <div className="bg-white rounded-xl border p-6">
        <DataTable columns={columns} data={data} total={data.length} page={1} pageSize={100} loading={loading} getRowKey={(b) => b.id}
          actions={(b) => (
            <>
              <Button variant="ghost" size="icon" onClick={() => startEdit(b)}><Edit className="w-4 h-4" /></Button>
              <Button variant="ghost" size="icon" onClick={() => setDeleteId(b.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
            </>
          )}
        />
      </div>
      <ConfirmDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)} onConfirm={handleDelete} variant="destructive" />
    </div>
  )
}
