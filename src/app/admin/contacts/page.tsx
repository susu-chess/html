"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { UploadZone } from "@/components/admin/UploadZone"
import { getToken } from "@/hooks/use-auth"
import { toast } from "sonner"
import { Save } from "lucide-react"

export default function AdminContactsPage() {
  const [form, setForm] = useState({ companyName: "", address: "", phone: "", email: "", workingHours: "", mapCoordinates: "", qrCodeUrl: "" })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    (async () => {
      try {
        const token = getToken()
        const res = await fetch("/api/admin/contacts", { headers: { Authorization: `Bearer ${token}` } })
        const json = await res.json()
        if (json.success && json.data) {
          const d = json.data
          setForm({ companyName: d.companyName || "", address: d.address || "", phone: d.phone || "", email: d.email || "", workingHours: d.workingHours || "", mapCoordinates: d.mapCoordinates || "", qrCodeUrl: d.qrCodeUrl || "" })
        }
      } catch { /* */ }
    })()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true)
    try {
      const token = getToken()
      const res = await fetch("/api/admin/contacts", { method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(form) })
      const json = await res.json()
      if (json.success) toast.success("保存成功")
      else toast.error(json.message)
    } catch { toast.error("网络错误") } finally { setSaving(false) }
  }

  return (
    <div>
      <div className="mb-6"><h1 className="text-2xl font-bold text-gray-900">联系我们管理</h1><p className="text-gray-500 mt-1">编辑联系方式和公司信息</p></div>
      <Card className="max-w-2xl">
        <CardHeader><CardTitle>联系信息</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>公司名称</Label><Input value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} /></div>
              <div><Label>电话</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="400-888-8888" /></div>
            </div>
            <div><Label>邮箱</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div><Label>地址</Label><Textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} rows={2} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>工作时间</Label><Input value={form.workingHours} onChange={(e) => setForm({ ...form, workingHours: e.target.value })} /></div>
              <div><Label>地图坐标</Label><Input value={form.mapCoordinates} onChange={(e) => setForm({ ...form, mapCoordinates: e.target.value })} placeholder="lat,lng" /></div>
            </div>
            <div>
              <Label>二维码</Label>
              <UploadZone accept="image/*" dir="contact" value={form.qrCodeUrl} onChange={(url) => setForm({ ...form, qrCodeUrl: url })} className="max-w-xs" />
            </div>
            <Button type="submit" disabled={saving}><Save className="w-4 h-4 mr-2" />{saving ? "保存中..." : "保存设置"}</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
