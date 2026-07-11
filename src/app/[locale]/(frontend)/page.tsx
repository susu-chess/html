"use client"

import { useState, useEffect } from "react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { ArrowRight, Download, Phone, Shield, Star, Truck, Flame } from "lucide-react"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card"
import { HeroBanner } from "@/components/frontend/HeroBanner"
import { ProductCard } from "@/components/frontend/ProductCard"
import { NewsCard } from "@/components/frontend/NewsCard"
import { formatFileSize } from "@/lib/utils"

type Product = {
  id: string; name: string; slug: string; description: string; type: string; thumbnail?: string
  model?: string; price?: number; isHot: boolean; isRecommended: boolean; viewCount?: number
}

type NewsItem = {
  id: string; title: string; slug: string; summary?: string; thumbnail?: string
  isTop: boolean; viewCount?: number; publishedAt?: string; category?: { name: string; slug: string }
}

export default function HomePage() {
  const t = useTranslations("home")
  const tc = useTranslations("common")
  const [hotProducts, setHotProducts] = useState<Product[]>([])
  const [latestNews, setLatestNews] = useState<NewsItem[]>([])
  const [hotDownloads, setHotDownloads] = useState<any[]>([])

  useEffect(() => {
    fetch("/api/public/products?isHot=true&pageSize=4")
      .then((r) => r.json()).then((j) => j.success && setHotProducts(j.data.data)).catch(() => {})
    fetch("/api/public/news?pageSize=3")
      .then((r) => r.json()).then((j) => j.success && setLatestNews(j.data.data)).catch(() => {})
    fetch("/api/public/downloads?sort=downloadCount&pageSize=4")
      .then((r) => r.json()).then((j) => j.success && setHotDownloads(j.data.hot || j.data.data?.slice(0, 4) || [])).catch(() => {})
  }, [])

  return (
    <div>
      <HeroBanner />

      {/* Features */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: Star, title: t("qualityAssurance"), desc: t("qualityAssuranceDesc") },
              { icon: Truck, title: t("nationwideDelivery"), desc: t("nationwideDeliveryDesc") },
              { icon: Shield, title: t("afterSalesService"), desc: t("afterSalesServiceDesc") },
              { icon: Phone, title: t("techSupport"), desc: t("techSupportDesc") },
            ].map((item) => (
              <div key={item.title} className="text-center">
                <div className="w-14 h-14 mx-auto mb-4 bg-blue-50 rounded-xl flex items-center justify-center">
                  <item.icon className="w-7 h-7 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">{item.title}</h3>
                <p className="text-sm text-gray-500">{item.desc}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* About */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">{t("aboutTitle")}</h2>
              <p className="text-gray-600 leading-relaxed mb-6">{t("aboutText1")}</p>
              <p className="text-gray-600 leading-relaxed mb-6">{t("aboutText2")}</p>
              <Link href="/about"><Button variant="outline">{t("learnMore")} <ArrowRight className="w-4 h-4 ml-2" /></Button></Link>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
              className="grid grid-cols-2 gap-4">
              {[
                { label: tc("windowCleanerType"), cls: "from-blue-100 to-blue-200 text-blue-600" },
                { label: tc("lawnMowerType"), cls: "from-green-100 to-green-200 text-green-600" },
                { label: t("rdCapability"), cls: "from-indigo-100 to-indigo-200 text-indigo-600" },
                { label: t("qualityService"), cls: "from-orange-100 to-orange-200 text-orange-600" },
              ].map((item) => (
                <div key={item.label} className={`aspect-square bg-gradient-to-br ${item.cls} rounded-2xl flex items-center justify-center`}>
                  <span className={`font-bold text-lg ${item.cls.split(" ")[2]}`}>{item.label}</span>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Hot Products */}
      {hotProducts.length > 0 && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">{t("hotProducts")}</h2>
              <p className="text-gray-500 max-w-2xl mx-auto">{t("hotProductsDesc")}</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {hotProducts.map((p, i) => (
                <ProductCard key={p.id} {...p} index={i} />
              ))}
            </div>
            <div className="text-center mt-8">
              <Link href="/products"><Button variant="outline" size="lg">{t("viewAllProducts")} <ArrowRight className="w-4 h-4 ml-2" /></Button></Link>
            </div>
          </div>
        </section>
      )}

      {/* Product Categories */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">{t("productCenter")}</h2>
            <p className="text-gray-500 max-w-2xl mx-auto">{t("productCenterDesc")}</p>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            {[
              { href: "/products?type=WINDOW_CLEANER", label: t("windowCleanerSeries"), bg: "from-blue-100 to-blue-200", color: "text-blue-600", desc: t("windowCleanerSeriesDesc") },
              { href: "/products?type=LAWN_MOWER", label: t("lawnMowerSeries"), bg: "from-green-100 to-green-200", color: "text-green-600", desc: t("lawnMowerSeriesDesc") },
            ].map((cat) => (
              <Link key={cat.href} href={cat.href} className="group">
                <Card className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-shadow">
                  <div className={`aspect-video bg-gradient-to-br ${cat.bg} flex items-center justify-center`}>
                    <span className={`text-4xl font-bold ${cat.color}`}>{cat.label.split("系列")[0]}</span>
                  </div>
                  <CardHeader>
                    <CardTitle className="group-hover:text-blue-600 transition-colors">{cat.label}</CardTitle>
                    <p className="text-sm text-gray-500">{cat.desc}</p>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Latest News */}
      {latestNews.length > 0 && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">{t("latestNews")}</h2>
              <p className="text-gray-500">{t("latestNewsDesc")}</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {latestNews.map((n, i) => (
                <NewsCard key={n.id} {...n} index={i} />
              ))}
            </div>
            <div className="text-center mt-8">
              <Link href="/news"><Button variant="outline" size="lg">{t("viewAllNews")} <ArrowRight className="w-4 h-4 ml-2" /></Button></Link>
            </div>
          </div>
        </section>
      )}

      {/* Hot Downloads */}
      {hotDownloads.length > 0 && (
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">{t("hotDownloads")}</h2>
              <p className="text-gray-500">{t("hotDownloadsDesc")}</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {hotDownloads.map((file, i) => (
                <motion.a
                  key={file.id}
                  href={file.fileUrl}
                  download
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="group flex items-center gap-4 p-4 bg-white rounded-xl border hover:border-blue-200 hover:shadow-md transition-all"
                  onClick={async (e) => {
                    try { await fetch(`/api/public/downloads/${file.id}/download`, { method: "POST" }) } catch { /* */ }
                  }}
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                    <Download className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-900 line-clamp-1 group-hover:text-blue-600 transition-colors">
                      {file.name}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary" className="text-[10px] px-1.5 py-0">{file.fileType}</Badge>
                      <span className="text-xs text-gray-400">{formatFileSize(file.fileSize)}</span>
                      <span className="text-xs text-orange-500 flex items-center gap-0.5">
                        <Flame className="w-3 h-3" />{file.downloadCount}
                      </span>
                    </div>
                  </div>
                </motion.a>
              ))}
            </div>
            <div className="text-center mt-8">
              <Link href="/downloads">
                <Button variant="outline" size="lg">{t("enterDownloadCenter")} <ArrowRight className="w-4 h-4 ml-2" /></Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Contact CTA */}
      <section className="py-16 bg-gradient-to-r from-blue-600 to-blue-700 text-white">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}>
            <h2 className="text-3xl font-bold mb-4">{t("ctaTitle")}</h2>
            <p className="text-blue-100 mb-8 max-w-2xl mx-auto">{t("ctaDesc")}</p>
            <Link href="/contact">
              <Button size="lg" variant="secondary" className="text-blue-700 font-semibold">{t("ctaButton")} <ArrowRight className="w-4 h-4 ml-2" /></Button>
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
