"use client"

import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { motion } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Eye } from "lucide-react"
import { cn } from "@/lib/utils"

type ProductCardProps = {
  name: string
  slug: string
  description: string
  type: string
  thumbnail?: string
  model?: string
  price?: number
  isHot?: boolean
  isRecommended?: boolean
  viewCount?: number
  index?: number
}

export function ProductCard({
  name,
  slug,
  description,
  type,
  thumbnail,
  model,
  price,
  isHot,
  isRecommended,
  viewCount,
  index = 0,
}: ProductCardProps) {
  const t = useTranslations("common")

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
    >
      <Link href={`/products/${slug}`}>
        <Card className="group overflow-hidden border border-gray-100 hover:border-blue-200 hover:shadow-xl transition-all duration-300 h-full">
          <div className="relative aspect-[4/3] bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden">
            {thumbnail ? (
              <img
                src={thumbnail}
                alt={name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            ) : (
              <div className={cn(
                "w-full h-full flex items-center justify-center text-2xl font-bold",
                type === "WINDOW_CLEANER" ? "text-blue-600 bg-blue-50" : "text-green-600 bg-green-50"
              )}>
                {type === "WINDOW_CLEANER" ? t("windowCleanerShort") : t("lawnMowerShort")}
              </div>
            )}
            <div className="absolute top-3 left-3 flex gap-1.5">
              {isHot && (
                <Badge className="bg-red-500 hover:bg-red-600 text-white border-0">Hot</Badge>
              )}
              {isRecommended && (
                <Badge className="bg-blue-500 hover:bg-blue-600 text-white border-0">Recommended</Badge>
              )}
            </div>
          </div>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="secondary" className="text-xs">
                {type === "WINDOW_CLEANER" ? t("windowCleanerType") : t("lawnMowerType")}
              </Badge>
              {model && <span className="text-xs text-gray-400">{model}</span>}
            </div>
            <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors mb-1.5 line-clamp-1">
              {name}
            </h3>
            <p className="text-sm text-gray-500 line-clamp-2 mb-3">
              {description || t("noDescription")}
            </p>
            <div className="flex items-center justify-between">
              {price !== undefined && price > 0 ? (
                <span className="text-lg font-bold text-red-600">
                  ¥{price.toLocaleString()}
                </span>
              ) : (
                <span className="text-sm text-gray-400">{t("pricePending")}</span>
              )}
              {viewCount !== undefined && (
                <span className="flex items-center gap-1 text-xs text-gray-400">
                  <Eye className="w-3 h-3" />
                  {viewCount}
                </span>
              )}
            </div>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  )
}
