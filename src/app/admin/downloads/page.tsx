"use client"

import { useState, useCallback, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
// Select not used; using native <select> for simplicity
import { DataTable, type Column } from "@/components/admin/DataTable"
import { ConfirmDialog } from "@/components/admin/ConfirmDialog"
import { UploadZone } from "@/components/admin/UploadZone"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Download, Trash2, Search, TrendingUp, Files, Edit } from "lucide-react"
import { getToken } from "@/hooks/use-auth"
import { toast } from "sonner"
import { formatFileSize } from "@/lib/utils"

type FileItem = { id: string; name: string; description?: string; fileUrl: string; fileType: string; fileSize: number; downloadCount: number; isActive: boolean; product?: { name: string }; category?: { name: string } }

export default function AdminDownloadsPage() {
  const [data, setData] = useState<FileItem[]>([])
  const [loading, setLoading] = useState(true)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [search, setSearch] = useState("")

  // Stats
  const [totalDownloads, setTotalDownloads] = useState(0)
  const [totalFiles, setTotalFiles] = useState(0)

  // Upload form
  const [form, setForm] = useState({ name: "", description: "", fileType: "PDF", fileSize: 0, fileUrl: "", categoryId: "", productId: "", isActive: true })
  const [saving, setSaving] = useState(false)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const token = getToken()
      const res = await fetch("/api/admin/downloads", { headers: { Authorization: `Bearer ${token}` } })
      const json = await res.json()
      if (json.success && json.data) {
        let items = json.data
        if (search) items = items.filter((f: FileItem) => f.name.toLowerCase().includes(search.toLowerCase()))
        setData(items)
        setTotalFiles(items.length)
        setTotalDownloads(items.reduce((sum: number, f: FileItem) => sum + (f.downloadCount || 0), 0))
      }
    } catch { /* */ } finally { setLoading(false) }
  }, [search])

  useEffect(() => { fetchData() }, [fetchData])

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.fileUrl) { toast.error("请填写文件名并上传文件"); return }
    setSaving(true)
    try {
      const token = getToken()
      const res = await fetch("/api/admin/downloads", {
        method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(form),
      })
      const json = await res.json()
      if (json.success) {
        toast.success("上传成功")
        fetchData()
        setForm({ name: "", description: "", fileType: "PDF", fileSize: 0, fileUrl: "", categoryId: "", productId: "", isActive: true })
      } else toast.error(json.message)
    } catch { toast.error("网络错误") } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    if (!deleteId) return
    try {
      const token = getToken()
      await fetch(`/api/admin/downloads/${deleteId}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } })
      toast.success("已删除")
      fetchData()
    } catch { toast.error("删除失败") } finally { setDeleteId(null) }
  }

  const toggleActive = async (file: FileItem) => {
    try {
      const token = getToken()
      await fetch(`/api/admin/downloads/${file.id}`, {
        method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ isActive: !file.isActive }),
      })
      fetchData()
    } catch { toast.error("操作失败") }
  }

  const columns: Column<FileItem>[] = [
    { key: "name", header: "文件名", cell: (f) => <span className="font-medium">{f.name}</span> },
    { key: "fileType", header: "类型", cell: (f) => <Badge variant="secondary">{f.fileType}</Badge> },
    { key: "fileSize", header: "大小", cell: (f) => formatFileSize(f.fileSize), sortable: true },
    { key: "downloadCount", header: "下载次数", sortable: true, cell: (f) => <span className="font-mono text-sm">{f.downloadCount.toLocaleString()}</span> },
    { key: "isActive", header: "状态", cell: (f) => <Badge variant={f.isActive ? "default" : "secondary"}>{f.isActive ? "启用" : "禁用"}</Badge> },
  ]

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">下载管理</h1>
        <p className="text-gray-500 mt-1">管理文件下载资源</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <Card className="border-0 bg-gradient-to-br from-blue-50 to-blue-100 shadow-sm">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center"><Files className="w-6 h-6 text-blue-600" /></div>
            <div><p className="text-2xl font-bold text-blue-900">{totalFiles}</p><p className="text-sm text-blue-600/70">文件总数</p></div>
          </CardContent>
        </Card>
        <Card className="border-0 bg-gradient-to-br from-green-50 to-green-100 shadow-sm">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center"><TrendingUp className="w-6 h-6 text-green-600" /></div>
            <div><p className="text-2xl font-bold text-green-900">{totalDownloads.toLocaleString()}</p><p className="text-sm text-green-600/70">累计下载</p></div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="list">
        <TabsList><TabsTrigger value="list">文件列表</TabsTrigger><TabsTrigger value="upload">上传文件</TabsTrigger></TabsList>

        <TabsContent value="list" className="mt-6">
          <Card>
            <CardContent className="pt-6">
              <div className="mb-4 flex items-center gap-2">
                <div className="relative max-w-sm">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <Input className="pl-9" placeholder="搜索文件..." value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
              </div>
              <DataTable columns={columns} data={data} total={data.length} page={1} pageSize={100} loading={loading} getRowKey={(f) => f.id}
                actions={(f) => (
                  <>
                    <Button variant="ghost" size="sm" onClick={() => toggleActive(f)} title={f.isActive ? "禁用" : "启用"}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <a href={f.fileUrl} download className="inline-flex items-center justify-center w-9 h-9 rounded-md hover:bg-gray-100 transition-colors">
                      <Download className="w-4 h-4" />
                    </a>
                    <Button variant="ghost" size="icon" onClick={() => setDeleteId(f.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                  </>
                )}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="upload" className="mt-6">
          <Card>
            <CardHeader><CardTitle>上传文件</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleUpload} className="max-w-xl space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>文件名 *</Label>
                    <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="文件显示名称" />
                  </div>
                  <div>
                    <Label>文件类型 *</Label>
                    <select className="w-full h-10 rounded-md border px-3 bg-white" value={form.fileType} onChange={(e) => setForm({ ...form, fileType: e.target.value })}>
                      {["PDF", "DOCX", "ZIP", "IMAGE", "VIDEO"].map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <Label>描述</Label>
                  <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="文件描述（选填）" />
                </div>
                <div>
                  <Label>文件 *</Label>
                  <UploadZone
                    accept=".pdf,.docx,.zip,.jpg,.jpeg,.png,.webp,.gif,.mp4"
                    dir="downloads"
                    value={form.fileUrl}
                    onChange={(url) => setForm({ ...form, fileUrl: url })}
                    onUploaded={(result) => setForm((prev) => ({ ...prev, fileSize: result.fileSize }))}
                    className="max-w-xs"
                  />
                </div>
                <Button type="submit" disabled={saving}>{saving ? "上传中..." : "确认上传"}</Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <ConfirmDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)} title="删除文件" description="确定删除此文件？删除后将无法恢复。" confirmText="删除" variant="destructive" onConfirm={handleDelete} />
    </div>
  )
}
