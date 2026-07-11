"use client"

import { useState, useEffect, use } from "react"
import { Link } from "@/i18n/navigation"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Breadcrumb } from "@/components/frontend/Breadcrumb"
import { ArrowLeft, Calendar, Eye } from "lucide-react"

type NewsDetail = {
  title: string; slug: string; summary?: string; content: string; thumbnail?: string
  status: string; isTop: boolean; viewCount: number; publishedAt?: string
  category?: { name: string; slug: string }
}

export default function NewsDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params)
  const [news, setNews] = useState<NewsDetail | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetch(`/api/public/news/${slug}`)
      .then((r) => r.json())
      .then((json) => { if (json.success) setNews(json.data) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [slug])

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 animate-pulse space-y-6">
        <div className="h-4 bg-gray-100 rounded w-48" />
        <div className="h-8 bg-gray-100 rounded w-3/4" />
        <div className="aspect-[2/1] bg-gray-100 rounded-xl" />
        <div className="space-y-3"><div className="h-4 bg-gray-100 rounded w-full" /><div className="h-4 bg-gray-100 rounded w-5/6" /><div className="h-4 bg-gray-100 rounded w-4/6" /></div>
      </div>
    )
  }

  if (!news) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">新闻不存在</h1>
        <Link href="/news"><Button>返回新闻列表</Button></Link>
      </div>
    )
  }

  return (
    <article className="max-w-4xl mx-auto px-4 py-12">
      <Breadcrumb items={[{ label: "新闻资讯", href: "/news" }, { label: news.title }]} />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        {/* Meta */}
        <div className="flex flex-wrap items-center gap-3 mb-4">
          {news.category && <Badge variant="secondary">{news.category.name}</Badge>}
          {news.isTop && <Badge className="bg-red-500 text-white border-0">置顶</Badge>}
          {news.publishedAt && (
            <span className="flex items-center gap-1 text-sm text-gray-400">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(news.publishedAt).toLocaleDateString("zh-CN")}
            </span>
          )}
          <span className="flex items-center gap-1 text-sm text-gray-400">
            <Eye className="w-3.5 h-3.5" />
            {news.viewCount} 次阅读
          </span>
        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-4">{news.title}</h1>
        {news.summary && <p className="text-lg text-gray-500 mb-8">{news.summary}</p>}

        {/* Cover */}
        {news.thumbnail && (
          <div className="aspect-[2/1] rounded-xl overflow-hidden mb-8 bg-gray-100">
            <img src={news.thumbnail} alt={news.title} className="w-full h-full object-cover" />
          </div>
        )}

        {/* Content */}
        {news.content ? (
          <div className="prose max-w-none text-gray-700 leading-relaxed" dangerouslySetInnerHTML={{ __html: news.content }} />
        ) : (
          <p className="text-gray-400 text-center py-8">暂无正文内容</p>
        )}

        {/* Back */}
        <div className="mt-12 pt-8 border-t">
          <Link href="/news">
            <Button variant="outline"><ArrowLeft className="w-4 h-4 mr-2" />返回新闻列表</Button>
          </Link>
        </div>
      </motion.div>
    </article>
  )
}
