"use client"

import { useState } from "react"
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
import { slugify } from "@/lib/utils"
import { ArrowLeft, Save } from "lucide-react"

export default function NewNewsPage() {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    title: "", titleEn: "", slug: "", summary: "", summaryEn: "", content: "", contentEn: "", thumbnail: "",
    categoryId: "", status: "DRAFT", isTop: false, publishedAt: new Date().toISOString().split("T")[0],
  })

  const updateField = (key: string, value: any) => setForm((prev) => ({ ...prev, [key]: value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title || !form.slug) { toast.error("请填写标题和标识"); return }
    setSaving(true)
    try {
      const token = getToken()
      const res = await fetch("/api/admin/news", {
        method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(form),
      })
      const json = await res.json()
      if (json.success) { toast.success("创建成功"); router.push("/admin/news") }
      else toast.error(json.message)
    } catch { toast.error("网络错误") } finally { setSaving(false) }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}><ArrowLeft className="w-5 h-5" /></Button>
          <div><h1 className="text-2xl font-bold text-gray-900">新增新闻</h1><p className="text-gray-500 mt-1">发布新的新闻资讯</p></div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" disabled={saving} onClick={() => updateField("status", "DRAFT")}>存草稿</Button>
          <Button onClick={handleSubmit} disabled={saving}><Save className="w-4 h-4 mr-2" />{saving ? "发布中..." : "发布"}</Button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader><CardTitle>基本信息</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>新闻标题 (中文) *</Label>
                <Input value={form.title} onChange={(e) => { updateField("title", e.target.value); updateField("slug", slugify(e.target.value)) }} placeholder="请输入标题" />
              </div>
              <div>
                <Label>News Title (English)</Label>
                <Input value={form.titleEn} onChange={(e) => updateField("titleEn", e.target.value)} placeholder="Enter English title" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>URL 标识 *</Label>
                <Input value={form.slug} onChange={(e) => updateField("slug", e.target.value)} placeholder="news-slug" />
              </div>
              <div>
                <Label>分类 ID</Label>
                <Input value={form.categoryId} onChange={(e) => updateField("categoryId", e.target.value)} placeholder="分类ID" />
              </div>
            </div>
            <div>
              <Label>摘要 (中文)</Label>
              <Textarea value={form.summary} onChange={(e) => updateField("summary", e.target.value)} placeholder="简要描述..." rows={2} />
            </div>
            <div>
              <Label>Summary (English)</Label>
              <Textarea value={form.summaryEn} onChange={(e) => updateField("summaryEn", e.target.value)} placeholder="English summary..." rows={2} />
            </div>
            <div>
              <Label>封面图片</Label>
              <UploadZone accept="image/*" dir="news" value={form.thumbnail} onChange={(url) => updateField("thumbnail", url)} className="max-w-xs" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>正文内容 / Content</CardTitle></CardHeader>
          <CardContent className="space-y-6">
            <div><Label className="mb-2 block">中文内容</Label>
            <RichEditor value={form.content} onChange={(v) => updateField("content", v)} /></div>
            <div><Label className="mb-2 block">English Content</Label>
            <RichEditor value={form.contentEn} onChange={(v) => updateField("contentEn", v)} /></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>发布设置</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Switch checked={form.isTop} onCheckedChange={(v) => updateField("isTop", v)} /><Label>置顶</Label>
              </div>
            </div>
            <div>
              <Label>发布时间</Label>
              <Input type="date" value={form.publishedAt} onChange={(e) => updateField("publishedAt", e.target.value)} />
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
