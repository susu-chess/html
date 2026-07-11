"use client"

import { useState, useCallback, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { DataTable, type Column } from "@/components/admin/DataTable"
import { ConfirmDialog } from "@/components/admin/ConfirmDialog"
import { Plus, Edit, Trash2 } from "lucide-react"
import { getToken } from "@/hooks/use-auth"
import { toast } from "sonner"

type AdminUser = { id: string; username: string; email: string; role: string; roleId: string; isActive: boolean; lastLoginAt?: string; createdAt: string }

export default function AdminsPage() {
  const [data, setData] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ username: "", email: "", password: "", roleId: "" })
  const [saving, setSaving] = useState(false)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const token = getToken()
      const res = await fetch("/api/admin/admins", { headers: { Authorization: `Bearer ${token}` } })
      const json = await res.json()
      if (json.success) setData(json.data)
    } catch { /* */ } finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.username || !form.email || !form.password || !form.roleId) { toast.error("请填写所有字段"); return }
    setSaving(true)
    try {
      const token = getToken()
      const res = await fetch("/api/admin/admins", {
        method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(form),
      })
      const json = await res.json()
      if (json.success) { toast.success("创建成功"); fetchData(); setShowForm(false); setForm({ username: "", email: "", password: "", roleId: "" }) }
      else toast.error(json.message)
    } catch { toast.error("网络错误") } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    if (!deleteId) return
    try {
      const token = getToken()
      await fetch(`/api/admin/admins/${deleteId}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } })
      toast.success("已删除"); fetchData()
    } catch { toast.error("删除失败") } finally { setDeleteId(null) }
  }

  const columns: Column<AdminUser>[] = [
    { key: "username", header: "用户名", cell: (a) => <span className="font-medium">{a.username}</span> },
    { key: "email", header: "邮箱" },
    { key: "role", header: "角色", cell: (a) => <Badge variant="secondary">{a.role}</Badge> },
    { key: "isActive", header: "状态", cell: (a) => <Badge variant={a.isActive ? "default" : "secondary"}>{a.isActive ? "启用" : "禁用"}</Badge> },
    { key: "lastLoginAt", header: "最后登录", cell: (a) => a.lastLoginAt ? new Date(a.lastLoginAt).toLocaleString("zh-CN") : "-" },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold text-gray-900">管理员管理</h1><p className="text-gray-500 mt-1">管理系统管理员账号</p></div>
        <Button onClick={() => setShowForm(true)}><Plus className="w-4 h-4 mr-2" />新增管理员</Button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl border p-6 mb-6 space-y-4">
          <h3 className="font-semibold">新增管理员</h3>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>用户名 *</Label><Input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} /></div>
            <div><Label>邮箱 *</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div><Label>密码 *</Label><Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
            <div><Label>角色 *</Label><Input value={form.roleId} onChange={(e) => setForm({ ...form, roleId: e.target.value })} placeholder="角色ID（从角色管理页获取）" /></div>
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={saving}>{saving ? "保存中..." : "创建"}</Button>
            <Button variant="outline" type="button" onClick={() => setShowForm(false)}>取消</Button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl border p-6">
        <DataTable columns={columns} data={data} total={data.length} page={1} pageSize={100} loading={loading} getRowKey={(a) => a.id}
          actions={(a) => (
            <Button variant="ghost" size="icon" onClick={() => setDeleteId(a.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
          )}
        />
      </div>
      <ConfirmDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)} title="删除管理员" description="确定删除此管理员？" confirmText="删除" variant="destructive" onConfirm={handleDelete} />
    </div>
  )
}
