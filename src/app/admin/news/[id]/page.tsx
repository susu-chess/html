"use client"

import { useState, useEffect, use } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { UploadZone } from "@/components/admin/UploadZone"
import { RichEditor } from "@/components/admin/RichEditor"
import { getToken } from "@/hooks/use-auth"
import { toast } from "sonner"
import { ArrowLeft, Save, Loader2 } from "lucide-react"

export default function EditNewsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    title: "", slug: "", summary: "", content: "", thumbnail: "",
    categoryId: "", status: "DRAFT", isTop: false, publishedAt: "",
  })

  useEffect(() => {
    (async () => {
      try {
        const token = getToken()
        const res = await fetch(`/api/admin/news/${id}`, { headers: { Authorization: `Bearer ${token}` } })
        const json = await res.json()
        if (json.success) {
          const d = json.data
          setForm({
            title: d.title || "", slug: d.slug || "", summary: d.summary || "", content: d.content || "",
            thumbnail: d.thumbnail || "", categoryId: d.categoryId || "",
            status: d.status || "DRAFT", isTop: d.isTop || false,
            publishedAt: d.publishedAt ? new Date(d.publishedAt).toISOString().split("T")[0] : "",
          })
        }
      } catch { toast.error("加载失败") } finally { setLoading(false) }
    })()
  }, [id])

  const updateField = (key: string, value: any) => setForm((prev) => ({ ...prev, [key]: value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title) { toast.error("请填写标题"); return }
    setSaving(true)
    try {
      const token = getToken()
      const res = await fetch(`/api/admin/news/${id}`, {
        method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(form),
      })
      const json = await res.json()
      if (json.success) { toast.success("更新成功"); router.push("/admin/news") }
      else toast.error(json.message)
    } catch { toast.error("网络错误") } finally { setSaving(false) }
  }

  if (loading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}><ArrowLeft className="w-5 h-5" /></Button>
          <div><h1 className="text-2xl font-bold text-gray-900">编辑新闻</h1><p className="text-gray-500 mt-1">修改新闻内容</p></div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => handleSubmit} disabled={saving}>存草稿</Button>
          <Button onClick={handleSubmit} disabled={saving}><Save className="w-4 h-4 mr-2" />{saving ? "保存中..." : "保存"}</Button>
        </div>
      </div>

      <form className="space-y-6">
        <Card>
          <CardHeader><CardTitle>基本信息</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>新闻标题 *</Label><Input value={form.title} onChange={(e) => updateField("title", e.target.value)} /></div>
              <div><Label>URL 标识</Label><Input value={form.slug} onChange={(e) => updateField("slug", e.target.value)} /></div>
            </div>
            <div><Label>摘要</Label><Textarea value={form.summary} onChange={(e) => updateField("summary", e.target.value)} rows={2} /></div>
            <div><Label>封面图片</Label><UploadZone accept="image/*" dir="news" value={form.thumbnail} onChange={(url) => updateField("thumbnail", url)} className="max-w-xs" /></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>正文内容</CardTitle></CardHeader>
          <CardContent><RichEditor value={form.content} onChange={(v) => updateField("content", v)} /></CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>发布设置</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2"><Switch checked={form.isTop} onCheckedChange={(v) => updateField("isTop", v)} /><Label>置顶</Label></div>
            </div>
            <div><Label>发布时间</Label><Input type="date" value={form.publishedAt} onChange={(e) => updateField("publishedAt", e.target.value)} /></div>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
