"use client"

import { Suspense } from "react"
import { useTranslations } from "next-intl"
import { useState, useEffect, useCallback } from "react"
import { Link } from "@/i18n/navigation"
import { useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Breadcrumb } from "@/components/frontend/Breadcrumb"
import { Search, FileText, Package, Newspaper } from "lucide-react"
import { formatFileSize } from "@/lib/utils"

type SearchResults = {
  products: { id: string; name: string; slug: string; description: string; type: string; thumbnail?: string }[]
  news: { id: string; title: string; slug: string; summary?: string; publishedAt?: string }[]
  downloads: { id: string; name: string; fileType: string; fileSize: number; fileUrl: string }[]
  total: number
}

function SearchContent() {
  const t = useTranslations("search")
  const searchParams = useSearchParams()
  const q = searchParams.get("q") || ""

  const [query, setQuery] = useState(q)
  const [results, setResults] = useState<SearchResults | null>(null)
  const [loading, setLoading] = useState(false)

  const doSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) { setResults(null); return }
    setLoading(true)
    try {
      const res = await fetch(`/api/public/search?q=${encodeURIComponent(searchQuery)}`)
      const json = await res.json()
      if (json.success) setResults(json.data)
    } catch { /* */ } finally { setLoading(false) }
  }, [])

  useEffect(() => {
    if (q) { setQuery(q); doSearch(q) }
  }, [q, doSearch])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      window.history.replaceState(null, "", `/search?q=${encodeURIComponent(query.trim())}`)
      doSearch(query.trim())
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <Breadcrumb items={[{ label: t("title") }]} />

      <div className="max-w-2xl mx-auto mb-12">
        <h1 className="text-3xl font-bold text-center mb-6">{t("title")}</h1>
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            className="flex-1 h-12 text-lg"
            placeholder="搜索产品、新闻、文件..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <Button type="submit" size="lg">
            <Search className="w-5 h-5" />
          </Button>
        </form>
      </div>

      {loading ? (
        <div className="space-y-4 max-w-3xl mx-auto">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-20 bg-gray-100 animate-pulse rounded-lg" />
          ))}
        </div>
      ) : results ? (
        results.total === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <Search className="w-12 h-12 mx-auto mb-4" />
            <p className="text-lg">未找到与 "{q}" 相关的结果</p>
            <p className="text-sm mt-2">请尝试其他关键词</p>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto space-y-8">
            <p className="text-gray-500">共找到 {results.total} 个结果</p>

            {/* Products */}
            {results.products.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <Package className="w-5 h-5 text-blue-600" />产品 ({results.products.length})
                </h2>
                <div className="space-y-2">
                  {results.products.map((p) => (
                    <Link key={p.id} href={`/products/${p.slug}`}
                      className="flex items-center gap-4 p-4 bg-white border rounded-lg hover:border-blue-200 hover:shadow-sm transition-all">
                      <div className="w-14 h-14 bg-gray-50 rounded-lg flex items-center justify-center shrink-0">
                        {p.thumbnail ? <img src={p.thumbnail} alt="" className="w-full h-full object-cover rounded-lg" /> : <Package className="w-6 h-6 text-gray-300" />}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-gray-900 hover:text-blue-600">{p.name}</p>
                        <p className="text-sm text-gray-500 truncate">{p.description}</p>
                      </div>
                      <Badge variant="secondary" className="shrink-0 ml-auto">
                        {p.type === "WINDOW_CLEANER" ? "擦窗机" : "除草机"}
                      </Badge>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* News */}
            {results.news.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <Newspaper className="w-5 h-5 text-green-600" />新闻 ({results.news.length})
                </h2>
                <div className="space-y-2">
                  {results.news.map((n) => (
                    <Link key={n.id} href={`/news/${n.slug}`}
                      className="block p-4 bg-white border rounded-lg hover:border-blue-200 transition-all">
                      <p className="font-medium text-gray-900 hover:text-blue-600">{n.title}</p>
                      {n.summary && <p className="text-sm text-gray-500 mt-1">{n.summary}</p>}
                      {n.publishedAt && <p className="text-xs text-gray-400 mt-2">{new Date(n.publishedAt).toLocaleDateString("zh-CN")}</p>}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Downloads */}
            {results.downloads.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-purple-600" />文件 ({results.downloads.length})
                </h2>
                <div className="space-y-2">
                  {results.downloads.map((d) => (
                    <a key={d.id} href={d.fileUrl} download
                      className="flex items-center justify-between p-4 bg-white border rounded-lg hover:border-blue-200 transition-all">
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="font-medium text-gray-900">{d.name}</p>
                          <p className="text-xs text-gray-500">{d.fileType} · {formatFileSize(d.fileSize)}</p>
                        </div>
                      </div>
                      <Button size="sm" variant="outline">下载</Button>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )
      ) : (
        <div className="text-center py-20 text-gray-400">
          <p className="text-lg">{t("pleaseEnter")}</p>
        </div>
      )}
    </div>
  )
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-12"><div className="animate-pulse max-w-2xl mx-auto"><div className="h-12 bg-gray-100 rounded mb-8" /></div></div>}>
      <div className="max-w-7xl mx-auto px-4 py-12">
        <SearchContent />
      </div>
    </Suspense>
  )
}
