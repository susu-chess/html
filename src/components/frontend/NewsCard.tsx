"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Eye, Calendar } from "lucide-react"

type NewsCardProps = {
  title: string
  slug: string
  summary?: string
  thumbnail?: string
  category?: { name: string; slug: string }
  publishedAt?: string
  viewCount?: number
  isTop?: boolean
  index?: number
}

export function NewsCard({
  title,
  slug,
  summary,
  thumbnail,
  category,
  publishedAt,
  viewCount,
  isTop,
  index = 0,
}: NewsCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
    >
      <Link href={`/news/${slug}`}>
        <Card className="group overflow-hidden border border-gray-100 hover:border-blue-200 hover:shadow-lg transition-all duration-300 h-full">
          {/* Thumbnail */}
          <div className="relative aspect-[16/9] bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden">
            {thumbnail ? (
              <img
                src={thumbnail}
                alt={title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">
                <Calendar className="w-10 h-10" />
              </div>
            )}
            {isTop && (
              <div className="absolute top-3 left-3">
                <Badge className="bg-red-500 hover:bg-red-600 text-white border-0">置顶</Badge>
              </div>
            )}
          </div>

          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-2">
              {category && (
                <Badge variant="secondary" className="text-xs">{category.name}</Badge>
              )}
              {publishedAt && (
                <span className="text-xs text-gray-400">{new Date(publishedAt).toLocaleDateString("zh-CN")}</span>
              )}
            </div>
            <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors mb-1.5 line-clamp-2">
              {title}
            </h3>
            {summary && (
              <p className="text-sm text-gray-500 line-clamp-2 mb-3">{summary}</p>
            )}
            {viewCount !== undefined && (
              <div className="flex items-center gap-1 text-xs text-gray-400">
                <Eye className="w-3 h-3" />
                {viewCount} 次阅读
              </div>
            )}
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  )
}
