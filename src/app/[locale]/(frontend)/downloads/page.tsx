"use client"

import { useState, useEffect, useCallback } from "react"
import { useTranslations } from "next-intl"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Breadcrumb } from "@/components/frontend/Breadcrumb"
import { FilePreviewModal } from "@/components/frontend/FilePreview"
import {
  Download, Search, TrendingUp, Files, Eye,
  FileText, ImageIcon, Film, Archive, Flame,
} from "lucide-react"
import { formatFileSize } from "@/lib/utils"
import { toast } from "sonner"

type DownloadFile = {
  id: string; name: string; description?: string; fileUrl: string
  fileType: string; fileSize: number; downloadCount: number; createdAt: string
  product?: { id: string; name: string; slug: string }
  category?: { name: string; slug: string }
}

type Stats = { totalFiles: number; totalDownloads: number }

const typeIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  PDF: FileText, DOCX: FileText, ZIP: Archive, IMAGE: ImageIcon, VIDEO: Film,
}

const typeFilters = [
  { label: "全部", value: "" },
  { label: "PDF", value: "PDF" },
  { label: "DOCX", value: "DOCX" },
  { label: "ZIP", value: "ZIP" },
  { label: "图片", value: "IMAGE" },
  { label: "视频", value: "VIDEO" },
]

const sortOptions = [
  { label: "最多下载", value: "downloadCount" },
  { label: "最新上传", value: "newest" },
  { label: "默认排序", value: "default" },
]

export default function DownloadsPage() {
  const t = useTranslations("downloads")
  const [files, setFiles] = useState<DownloadFile[]>([])
  const [hot, setHot] = useState<DownloadFile[]>([])
  const [stats, setStats] = useState<Stats>({ totalFiles: 0, totalDownloads: 0 })
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [filter, setFilter] = useState("")
  const [sort, setSort] = useState("downloadCount")
  const [search, setSearch] = useState("")
  const [searchInput, setSearchInput] = useState("")
  const [loading, setLoading] = useState(true)
  const [previewFile, setPreviewFile] = useState<DownloadFile | null>(null)

  const pageSize = 12

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize), sort })
      if (filter) params.set("type", filter)
      if (search) params.set("search", search)

      const res = await fetch(`/api/public/downloads?${params}`)
      const json = await res.json()
      if (json.success) {
        setFiles(json.data.data)
        setTotal(json.data.total)
        setHot(json.data.hot || [])
        setStats(json.data.stats || { totalFiles: 0, totalDownloads: 0 })
      }
    } catch { /* */ } finally { setLoading(false) }
  }, [page, filter, sort, search])

  useEffect(() => { fetchData() }, [fetchData])

  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); setSearch(searchInput); setPage(1) }

  const handleDownload = async (file: DownloadFile) => {
    try {
      await fetch(`/api/public/downloads/${file.id}/download`, { method: "POST" })
      setFiles((prev) => prev.map((f) => f.id === file.id ? { ...f, downloadCount: f.downloadCount + 1 } : f))
      setHot((prev) => prev.map((f) => f.id === file.id ? { ...f, downloadCount: f.downloadCount + 1 } : f))
      toast.success("下载开始")
    } catch { /* */ }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <Breadcrumb items={[{ label: t("title") }]} />

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">{t("title")}</h1>
        <p className="text-gray-500 mt-2">{t("description")}</p>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <Card className="border-0 bg-gradient-to-br from-blue-50 to-blue-100 shadow-sm">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
              <Files className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-900">{stats.totalFiles}</p>
              <p className="text-sm text-blue-600/70">{t("totalFiles")}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 bg-gradient-to-br from-green-50 to-green-100 shadow-sm">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-green-900">{stats.totalDownloads.toLocaleString()}</p>
              <p className="text-sm text-green-600/70">{t("totalDownloads")}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Hot Downloads */}
      {hot.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-10"
        >
          <div className="flex items-center gap-2 mb-4">
            <Flame className="w-5 h-5 text-orange-500" />
            <h2 className="text-lg font-semibold text-gray-900">{t("hotTitle")}</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {hot.map((file, i) => {
              const Icon = typeIcons[file.fileType] || FileText
              return (
                <motion.div
                  key={file.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="group bg-white border rounded-xl p-4 hover:border-blue-200 hover:shadow-md transition-all cursor-pointer"
                  onClick={() => setPreviewFile(file)}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-gray-600" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900 line-clamp-2 group-hover:text-blue-600 transition-colors">
                        {file.name}
                      </p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0">{file.fileType}</Badge>
                        <span className="text-xs text-gray-400">{formatFileSize(file.fileSize)}</span>
                      </div>
                      <p className="text-xs text-orange-500 mt-1 flex items-center gap-1">
                        <Download className="w-3 h-3" />{file.downloadCount} 次
                      </p>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </motion.section>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <form onSubmit={handleSearch} className="flex gap-2 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input className="pl-9" placeholder="搜索文件..." value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)} />
          </div>
          <Button type="submit" variant="outline">搜索</Button>
        </form>

        <div className="flex gap-2 flex-wrap">
          {typeFilters.map((t) => (
            <Button key={t.value} variant={filter === t.value ? "default" : "outline"} size="sm"
              onClick={() => { setFilter(t.value); setPage(1) }}>
              {t.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Sort */}
      <div className="flex items-center gap-2 mb-4 text-sm">
        <span className="text-gray-500">排序：</span>
        {sortOptions.map((o) => (
          <button key={o.value}
            className={`px-3 py-1 rounded-full transition-colors ${sort === o.value ? "bg-blue-100 text-blue-700 font-medium" : "text-gray-500 hover:text-gray-700"}`}
            onClick={() => { setSort(o.value); setPage(1) }}>
            {o.label}
          </button>
        ))}
        <span className="text-gray-400 ml-auto">共 {total} 个文件</span>
      </div>

      {/* File List */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-20 bg-gray-100 animate-pulse rounded-xl" />
          ))}
        </div>
      ) : files.length > 0 ? (
        <div className="space-y-3">
          {files.map((file, i) => {
            const Icon = typeIcons[file.fileType] || FileText
            return (
              <motion.div
                key={file.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                className="group flex items-center justify-between p-5 bg-white border rounded-xl hover:border-blue-300 hover:shadow-md transition-all"
              >
                <div className="flex items-center gap-4 min-w-0 flex-1">
                  <button
                    className="w-14 h-14 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl flex items-center justify-center shrink-0 hover:scale-105 transition-transform"
                    onClick={() => setPreviewFile(file)}
                  >
                    <Icon className="w-7 h-7 text-gray-600" />
                  </button>
                  <div className="min-w-0">
                    <button
                      className="text-left font-semibold text-gray-900 hover:text-blue-600 transition-colors truncate block max-w-full"
                      onClick={() => setPreviewFile(file)}
                    >
                      {file.name}
                    </button>
                    {file.description && (
                      <p className="text-sm text-gray-500 truncate mt-0.5">{file.description}</p>
                    )}
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      <Badge variant="secondary" className="text-xs">{file.fileType}</Badge>
                      <span className="text-xs text-gray-400">{formatFileSize(file.fileSize)}</span>
                      <span className="text-xs text-gray-400">下载 {file.downloadCount} 次</span>
                      {file.product && (
                        <Badge variant="outline" className="text-xs">{file.product.name}</Badge>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 ml-4">
                  <Button variant="ghost" size="sm" onClick={() => setPreviewFile(file)}>
                    <Eye className="w-4 h-4 mr-1" />预览
                  </Button>
                  <a href={file.fileUrl} download onClick={() => handleDownload(file)}>
                    <Button size="sm">
                      <Download className="w-4 h-4 mr-1.5" />下载
                    </Button>
                  </a>
                </div>
              </motion.div>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-20 text-gray-400">
          <Download className="w-12 h-12 mx-auto mb-4" />
          <p className="text-lg">{t("noFiles")}</p>
          <p className="text-sm mt-2">{t("noFilesDesc")}</p>
        </div>
      )}

      {/* Pagination */}
      {total > pageSize && (
        <div className="flex justify-center gap-2 mt-8">
          {Array.from({ length: Math.ceil(total / pageSize) }).map((_, i) => (
            <Button key={i} variant={page === i + 1 ? "default" : "outline"} size="sm"
              onClick={() => setPage(i + 1)}>
              {i + 1}
            </Button>
          ))}
        </div>
      )}

      {/* Preview Modal */}
      <FilePreviewModal
        file={previewFile}
        open={!!previewFile}
        onClose={() => setPreviewFile(null)}
      />
    </div>
  )
}
