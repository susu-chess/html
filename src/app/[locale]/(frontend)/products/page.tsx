"use client"

import { Suspense } from "react"
import { useState, useEffect, useCallback } from "react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Breadcrumb } from "@/components/frontend/Breadcrumb"
import { ProductCard } from "@/components/frontend/ProductCard"
import { Search } from "lucide-react"

// ... types and ProductListContent component follow

type Product = {
  id: string; name: string; slug: string; description: string; type: string; thumbnail?: string
  model?: string; price?: number; isHot: boolean; isRecommended: boolean; viewCount?: number
}

type PaginatedData = { data: Product[]; total: number; page: number; pageSize: number; totalPages: number }

function ProductsContent() {
  const t = useTranslations("products")
  const searchParams = useSearchParams()
  const type = searchParams.get("type") || ""
  const isHot = searchParams.get("isHot") || ""

  const [data, setData] = useState<PaginatedData | null>(null)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [searchInput, setSearchInput] = useState("")

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: String(page), pageSize: "12" })
      if (type) params.set("type", type)
      if (isHot) params.set("isHot", isHot)
      if (search) params.set("search", search)

      const res = await fetch(`/api/public/products?${params}`)
      const json = await res.json()
      if (json.success) setData(json.data)
    } catch { /* */ } finally { setLoading(false) }
  }, [page, type, isHot, search])

  useEffect(() => { fetchProducts() }, [fetchProducts])

  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); setSearch(searchInput); setPage(1) }

  const title = type === "WINDOW_CLEANER" ? t("windowCleaner") : type === "LAWN_MOWER" ? t("lawnMower") : t("title")

  return (
    <div>
      <Breadcrumb items={[{ label: t("title") }]} />
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
          <p className="text-gray-500 mt-1">{data ? t("count", { count: data.total }) : t("loading")}</p>
        </div>
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input className="pl-9 w-48 lg:w-64" placeholder={t("search")} value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
          </div>
          <Button type="submit" variant="outline">{t("searchButton")}</Button>
        </form>
      </div>
      <div className="flex gap-2 mb-8 flex-wrap">
        {[
          { label: t("all"), href: "/products" },
          { label: t("windowCleaner"), href: "/products?type=WINDOW_CLEANER" },
          { label: t("lawnMower"), href: "/products?type=LAWN_MOWER" },
          { label: t("hotProducts"), href: "/products?isHot=true" },
        ].map((tab) => (
          <Link key={tab.href} href={tab.href}>
            <Button variant={
              (tab.href.includes("WINDOW_CLEANER") && type === "WINDOW_CLEANER") ||
              (tab.href.includes("LAWN_MOWER") && type === "LAWN_MOWER") ||
              (tab.href.includes("isHot") && isHot === "true") ||
              (tab.href === "/products" && !type && !isHot) ? "default" : "outline"
            } size="sm">{tab.label}</Button>
          </Link>
        ))}
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="border rounded-xl overflow-hidden">
              <div className="aspect-[4/3] bg-gray-100 animate-pulse" />
              <div className="p-5 space-y-3">
                <div className="h-4 bg-gray-100 animate-pulse rounded w-1/3" />
                <div className="h-5 bg-gray-100 animate-pulse rounded w-2/3" />
                <div className="h-4 bg-gray-100 animate-pulse rounded w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : data && data.data.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {data.data.map((p, i) => (<ProductCard key={p.id} {...p} index={i} />))}
        </div>
      ) : (
        <div className="text-center py-20 text-gray-400">
          <p className="text-lg">{t("noProducts")}</p>
          <p className="text-sm mt-2">{t("noProductsDesc")}</p>
        </div>
      )}

      {data && data.totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-12">
          {Array.from({ length: data.totalPages }).map((_, i) => (
            <Button key={i} variant={page === i + 1 ? "default" : "outline"} size="sm" onClick={() => setPage(i + 1)}>{i + 1}</Button>
          ))}
        </div>
      )}
    </div>
  )
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-12"><div className="animate-pulse space-y-4"><div className="h-8 bg-gray-100 rounded w-48" /><div className="h-screen max-h-[600px] bg-gray-50 rounded-xl" /></div></div>}>
      <div className="max-w-7xl mx-auto px-4 py-12">
        <ProductsContent />
      </div>
    </Suspense>
  )
}
