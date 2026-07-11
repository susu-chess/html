"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { getToken } from "@/hooks/use-auth"
import { toast } from "sonner"
import { Save } from "lucide-react"

export default function SettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    (async () => {
      try {
        const token = getToken()
        const res = await fetch("/api/admin/settings", { headers: { Authorization: `Bearer ${token}` } })
        const json = await res.json()
        if (json.success) setSettings(json.data || {})
      } catch { /* */ }
    })()
  }, [])

  const update = (key: string, value: string) => setSettings((prev) => ({ ...prev, [key]: value }))

  const handleSave = async () => {
    setSaving(true)
    try {
      const token = getToken()
      const res = await fetch("/api/admin/settings", {
        method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(settings),
      })
      const json = await res.json()
      if (json.success) toast.success("保存成功")
      else toast.error(json.message)
    } catch { toast.error("网络错误") } finally { setSaving(false) }
  }

  return (
    <div>
      <div className="mb-6"><h1 className="text-2xl font-bold text-gray-900">网站设置</h1><p className="text-gray-500 mt-1">配置网站基本信息和 SEO 参数</p></div>

      <Tabs defaultValue="general">
        <TabsList>
          <TabsTrigger value="general">基本设置</TabsTrigger>
          <TabsTrigger value="seo">SEO 设置</TabsTrigger>
          <TabsTrigger value="upload">上传设置</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="mt-6">
          <Card>
            <CardHeader><CardTitle>网站信息</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div><Label>网站名称</Label><Input value={settings.site_name || ""} onChange={(e) => update("site_name", e.target.value)} /></div>
              <div><Label>网站描述</Label><Textarea value={settings.site_description || ""} onChange={(e) => update("site_description", e.target.value)} /></div>
              <div><Label>备案号</Label><Input value={settings.site_icp || ""} onChange={(e) => update("site_icp", e.target.value)} placeholder="粤ICP备XXXXXXXX号" /></div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="seo" className="mt-6">
          <Card>
            <CardHeader><CardTitle>SEO 设置</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div><Label>首页标题</Label><Input value={settings.seo_title || ""} onChange={(e) => update("seo_title", e.target.value)} /></div>
              <div><Label>首页描述</Label><Textarea value={settings.seo_description || ""} onChange={(e) => update("seo_description", e.target.value)} /></div>
              <div><Label>关键词</Label><Input value={settings.site_keywords || ""} onChange={(e) => update("site_keywords", e.target.value)} placeholder="用逗号分隔" /></div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="upload" className="mt-6">
          <Card>
            <CardHeader><CardTitle>上传设置</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div><Label>最大文件大小 (字节)</Label><Input type="number" value={settings.upload_max_size || ""} onChange={(e) => update("upload_max_size", e.target.value)} /></div>
              <div><Label>允许的文件类型</Label><Input value={settings.upload_allowed_types || ""} onChange={(e) => update("upload_allowed_types", e.target.value)} /></div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Button className="mt-6" onClick={handleSave} disabled={saving}><Save className="w-4 h-4 mr-2" />{saving ? "保存中..." : "保存设置"}</Button>
    </div>
  )
}
