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

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    name: "", nameEn: "", slug: "", description: "", descriptionEn: "", content: "", contentEn: "", type: "WINDOW_CLEANER", categoryId: "",
    model: "", brand: "", price: "", specs: "[]", features: "[]", scenarios: "[]",
    videoUrl: "", thumbnail: "", images: "[]", isActive: true, isRecommended: false, isHot: false, sort: "0",
  })

  useEffect(() => {
    (async () => {
      try {
        const token = getToken()
        const res = await fetch(`/api/admin/products/${id}`, { headers: { Authorization: `Bearer ${token}` } })
        const json = await res.json()
        if (json.success) {
          const d = json.data
          setForm({
            name: d.name || "", nameEn: d.nameEn || "", slug: d.slug || "", description: d.description || "", descriptionEn: d.descriptionEn || "", content: d.content || "", contentEn: d.contentEn || "",
            type: d.type || "WINDOW_CLEANER", categoryId: d.categoryId || "",
            model: d.model || "", brand: d.brand || "", price: d.price?.toString() || "",
            specs: d.specs || "[]", features: d.features || "[]", scenarios: d.scenarios || "[]",
            videoUrl: d.videoUrl || "", thumbnail: d.thumbnail || "", images: d.images || "[]",
            isActive: d.isActive ?? true, isRecommended: d.isRecommended ?? false, isHot: d.isHot ?? false,
            sort: d.sort?.toString() || "0",
          })
        }
      } catch { toast.error("加载失败") } finally { setLoading(false) }
    })()
  }, [id])

  const updateField = (key: string, value: any) => setForm((prev) => ({ ...prev, [key]: value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name) { toast.error("请填写产品名称"); return }
    setSaving(true)
    try {
      const token = getToken()
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...form, price: parseFloat(form.price) || undefined, sort: parseInt(form.sort) || 0 }),
      })
      const json = await res.json()
      if (json.success) { toast.success("更新成功"); router.push("/admin/products") }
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
          <div><h1 className="text-2xl font-bold text-gray-900">编辑产品</h1><p className="text-gray-500 mt-1">修改产品信息</p></div>
        </div>
        <Button onClick={handleSubmit} disabled={saving}><Save className="w-4 h-4 mr-2" />{saving ? "保存中..." : "保存"}</Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader><CardTitle>基本信息</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>产品名称 (中文) *</Label><Input value={form.name} onChange={(e) => updateField("name", e.target.value)} /></div>
              <div><Label>Product Name (English)</Label><Input value={form.nameEn} onChange={(e) => updateField("nameEn", e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>URL 标识</Label><Input value={form.slug} onChange={(e) => updateField("slug", e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>类型</Label>
                <select className="w-full h-10 rounded-md border px-3 bg-white" value={form.type} onChange={(e) => updateField("type", e.target.value)}>
                  <option value="WINDOW_CLEANER">智能擦窗机</option><option value="LAWN_MOWER">除草机</option>
                </select>
              </div>
              <div><Label>型号</Label><Input value={form.model} onChange={(e) => updateField("model", e.target.value)} /></div>
              <div><Label>品牌</Label><Input value={form.brand} onChange={(e) => updateField("brand", e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div><Label>价格</Label><Input type="number" value={form.price} onChange={(e) => updateField("price", e.target.value)} /></div>
              <div><Label>排序</Label><Input type="number" value={form.sort} onChange={(e) => updateField("sort", e.target.value)} /></div>
              <div><Label>分类 ID</Label><Input value={form.categoryId} onChange={(e) => updateField("categoryId", e.target.value)} /></div>
            </div>
            <div><Label>简要描述 (中文)</Label><Textarea value={form.description} onChange={(e) => updateField("description", e.target.value)} rows={2} /></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>产品图片</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div><Label>缩略图</Label><UploadZone accept="image/*" dir="products" value={form.thumbnail} onChange={(url) => updateField("thumbnail", url)} className="max-w-xs" /></div>
            <div><Label>视频链接</Label><Input value={form.videoUrl} onChange={(e) => updateField("videoUrl", e.target.value)} /></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>产品详情 / Product Details</CardTitle></CardHeader>
          <CardContent className="space-y-6"><div><Label className="mb-2 block">中文内容</Label><RichEditor value={form.content} onChange={(v) => updateField("content", v)} /></div><div><Label className="mb-2 block">English Content</Label><RichEditor value={form.contentEn} onChange={(v) => updateField("contentEn", v)} /></div></CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>发布设置</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2"><Switch checked={form.isActive} onCheckedChange={(v) => updateField("isActive", v)} /><Label>上架</Label></div>
              <div className="flex items-center gap-2"><Switch checked={form.isRecommended} onCheckedChange={(v) => updateField("isRecommended", v)} /><Label>推荐</Label></div>
              <div className="flex items-center gap-2"><Switch checked={form.isHot} onCheckedChange={(v) => updateField("isHot", v)} /><Label>热门</Label></div>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
