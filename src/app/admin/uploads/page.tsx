"use client"

import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { DataTable, type Column } from "@/components/admin/DataTable"
import { UploadZoneMultiple } from "@/components/admin/UploadZone"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getToken } from "@/hooks/use-auth"
import { formatFileSize, formatDate } from "@/lib/utils"
import { toast } from "sonner"
import {
  Search, Trash2, Download, Copy, ImageIcon, FileText,
  Film, Filter,
} from "lucide-react"

type UploadItem = {
  id: string; filename: string; originalName: string
  mimeType: string; fileSize: number; fileUrl: string; filePath: string
  createdBy?: string; createdAt: string
}

const typeFilters = [
  { key: "", label: "全部" },
  { key: "image", label: "图片", icon: ImageIcon },
  { key: "video", label: "视频", icon: Film },
  { key: "application", label: "文档", icon: FileText },
]

export default function UploadsPage() {
  const [data, setData] = useState<UploadItem[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState("")
  const [loading, setLoading] = useState(true)
  const [uploaded, setUploaded] = useState<string[]>([])

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const token = getToken()
      const params = new URLSearchParams({ page: String(page), pageSize: "20" })
      if (filter) params.set("type", filter)

      const res = await fetch(`/api/admin/upload?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const json = await res.json()
      if (json.success) {
        let items = json.data.data
        if (search) {
          items = items.filter((f: UploadItem) =>
            f.originalName.toLowerCase().includes(search.toLowerCase())
          )
        }
        setData(items)
        setTotal(items.length)
      }
    } catch { /* */ } finally { setLoading(false) }
  }, [page, search, filter])

  useEffect(() => { fetchData() }, [fetchData])

  const copyUrl = (url: string) => {
    const fullUrl = window.location.origin + url
    navigator.clipboard.writeText(fullUrl).then(() => {
      toast.success("已复制链接")
    }).catch(() => {
      toast.error("复制失败")
    })
  }

  const columns: Column<UploadItem>[] = [
    {
      key: "originalName", header: "文件名",
      cell: (f) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden shrink-0">
            {f.mimeType.startsWith("image/") ? (
              <img src={f.fileUrl} alt="" className="w-full h-full object-cover" loading="lazy" />
            ) : f.mimeType.startsWith("video/") ? (
              <Film className="w-5 h-5 text-purple-500" />
            ) : (
              <FileText className="w-5 h-5 text-blue-500" />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium truncate max-w-[200px]">{f.originalName}</p>
            <p className="text-xs text-gray-400">{f.filename}</p>
          </div>
        </div>
      ),
    },
    {
      key: "mimeType", header: "类型",
      cell: (f) => {
        const isImage = f.mimeType.startsWith("image/")
        const isVideo = f.mimeType.startsWith("video/")
        return (
          <Badge variant={isImage ? "default" : isVideo ? "secondary" : "outline"} className="text-xs">
            {isImage ? "图片" : isVideo ? "视频" : f.mimeType.split("/")[1] || f.mimeType}
          </Badge>
        )
      },
    },
    { key: "fileSize", header: "大小", cell: (f) => <span className="text-xs">{formatFileSize(f.fileSize)}</span> },
    { key: "createdAt", header: "上传时间", cell: (f) => <span className="text-xs">{formatDate(f.createdAt, true)}</span> },
  ]

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">上传管理</h1>
        <p className="text-gray-500 mt-1">管理已上传的文件资源，支持批量上传和预览</p>
      </div>

      <Tabs defaultValue="list">
        <TabsList>
          <TabsTrigger value="list">文件列表</TabsTrigger>
          <TabsTrigger value="upload">上传文件</TabsTrigger>
        </TabsList>

        {/* File List */}
        <TabsContent value="list" className="mt-6">
          <Card>
            <CardContent className="pt-6">
              {/* Filters */}
              <div className="flex items-center gap-3 mb-6">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <Input
                    className="pl-9"
                    placeholder="搜索文件名..."
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setPage(1) }}
                  />
                </div>
                <div className="flex gap-1">
                  {typeFilters.map((t) => (
                    <Button
                      key={t.key}
                      variant={filter === t.key ? "default" : "outline"}
                      size="sm"
                      onClick={() => { setFilter(t.key); setPage(1) }}
                    >
                      {t.icon && <t.icon className="w-3.5 h-3.5 mr-1" />}
                      {t.label}
                    </Button>
                  ))}
                </div>
              </div>

              <DataTable
                columns={columns}
                data={data}
                total={total}
                page={page}
                pageSize={20}
                loading={loading}
                getRowKey={(f) => f.id}
                onPageChange={setPage}
                actions={(f) => (
                  <>
                    <Button variant="ghost" size="icon" onClick={() => copyUrl(f.fileUrl)} title="复制链接">
                      <Copy className="w-4 h-4" />
                    </Button>
                    <a href={f.fileUrl} download target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center w-9 h-9 rounded-md hover:bg-gray-100 transition-colors">
                      <Download className="w-4 h-4" />
                    </a>
                  </>
                )}
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Upload */}
        <TabsContent value="upload" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>上传文件</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="max-w-2xl">
                <UploadZoneMultiple
                  accept=".jpg,.jpeg,.png,.webp,.gif,.svg,.pdf,.docx,.xlsx,.zip,.mp4"
                  dir="general"
                  maxFiles={20}
                  onChange={(urls) => {
                    setUploaded(urls)
                    if (urls.length > 0) fetchData()
                  }}
                />

                {uploaded.length > 0 && (
                  <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-xl">
                    <p className="text-sm font-medium text-green-800 mb-2">
                      上传完成！共 {uploaded.length} 个文件
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {uploaded.map((url, i) => (
                        <Button
                          key={i}
                          variant="outline"
                          size="sm"
                          onClick={() => copyUrl(url)}
                        >
                          <Copy className="w-3 h-3 mr-1" />
                          {url.split("/").pop()}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
