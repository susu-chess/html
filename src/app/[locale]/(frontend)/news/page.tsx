"use client"

import { useState, useEffect, useCallback } from "react"
import { useTranslations } from "next-intl"
import { Breadcrumb } from "@/components/frontend/Breadcrumb"
import { NewsCard } from "@/components/frontend/NewsCard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"

type NewsItem = {
  id: string; title: string; slug: string; summary?: string; thumbnail?: string
  isTop: boolean; viewCount?: number; publishedAt?: string; category?: { name: string; slug: string }
}

export default function NewsPage() {
  const t = useTranslations("news")
  const [data, setData] = useState<NewsItem[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [searchInput, setSearchInput] = useState("")
  const [loading, setLoading] = useState(true)

  const fetchNews = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: String(page), pageSize: "9" })
      if (search) params.set("search", search)
      const res = await fetch(`/api/public/news?${params}`)
      const json = await res.json()
      if (json.success) { setData(json.data.data); setTotal(json.data.total) }
    } catch { /* */ } finally { setLoading(false) }
  }, [page, search])

  useEffect(() => { fetchNews() }, [fetchNews])

  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); setSearch(searchInput); setPage(1) }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <Breadcrumb items={[{ label: t("title") }]} />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{t("title")}</h1>
          <p className="text-gray-500 mt-1">{t("subtitle")} · {t("count", { count: total })}</p>
        </div>
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input className="pl-9 w-48 lg:w-64" placeholder={t("search")} value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
          </div>
          <Button type="submit" variant="outline">{t("searchButton")}</Button>
        </form>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="border rounded-xl overflow-hidden">
              <div className="aspect-[16/9] bg-gray-100 animate-pulse" />
              <div className="p-5 space-y-3">
                <div className="h-4 bg-gray-100 animate-pulse rounded w-1/4" />
                <div className="h-5 bg-gray-100 animate-pulse rounded w-3/4" />
                <div className="h-4 bg-gray-100 animate-pulse rounded w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : data.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.map((n, i) => (
            <NewsCard key={n.id} {...n} index={i} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-gray-400">
          <p className="text-lg">{t("noNews")}</p>
          <p className="text-sm mt-2">{t("noNewsDesc")}</p>
        </div>
      )}

      {total > 9 && (
        <div className="flex justify-center gap-2 mt-12">
          {Array.from({ length: Math.ceil(total / 9) }).map((_, i) => (
            <Button key={i} variant={page === i + 1 ? "default" : "outline"} size="sm" onClick={() => setPage(i + 1)}>{i + 1}</Button>
          ))}
        </div>
      )}
    </div>
  )
}
