"use client"

import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { motion } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, Eye } from "lucide-react"

type NewsCardProps = {
  title: string
  slug: string
  summary?: string
  thumbnail?: string
  isTop?: boolean
  viewCount?: number
  publishedAt?: string
  category?: { name: string; slug: string }
  index?: number
}

export function NewsCard({
  title,
  slug,
  summary,
  thumbnail,
  isTop,
  viewCount,
  publishedAt,
  category,
  index = 0,
}: NewsCardProps) {
  const t = useTranslations("newsDetail")

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
    >
      <Link href={`/news/${slug}`}>
        <Card className="group overflow-hidden border border-gray-100 hover:border-blue-200 hover:shadow-xl transition-all duration-300 h-full">
          {thumbnail && (
            <div className="aspect-[16/9] bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden">
              <img
                src={thumbnail}
                alt={title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
          )}
          <CardContent className={cn("p-5", !thumbnail && "pt-5")}>
            <div className="flex items-center gap-2 mb-2">
              {category && (
                <Badge variant="secondary" className="text-xs">
                  {category.name}
                </Badge>
              )}
              {isTop && (
                <Badge className="bg-red-500 hover:bg-red-600 text-white border-0 text-xs">
                  {t("pinned")}
                </Badge>
              )}
            </div>
            <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors mb-1.5 line-clamp-2">
              {title}
            </h3>
            {summary && (
              <p className="text-sm text-gray-500 line-clamp-2 mb-3">{summary}</p>
            )}
            <div className="flex items-center gap-4 text-xs text-gray-400 mt-auto">
              {publishedAt && (
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(publishedAt).toLocaleDateString()}
                </span>
              )}
              {viewCount !== undefined && (
                <span className="flex items-center gap-1">
                  <Eye className="w-3 h-3" />
                  {t("readCount", { count: viewCount })}
                </span>
              )}
            </div>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  )
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ")
}
