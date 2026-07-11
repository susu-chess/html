"use client"

import { useState, useEffect, use } from "react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Breadcrumb } from "@/components/frontend/Breadcrumb"
import { ProductCard } from "@/components/frontend/ProductCard"
import { Download, FileText, Film, Eye, Package, Tag } from "lucide-react"

type ProductDetail = {
  id: string; name: string; slug: string; description: string; content: string
  type: string; model?: string; brand?: string; price?: number
  specs: string; features: string; scenarios: string
  videoUrl?: string; thumbnail: string; images: string
  isHot: boolean; isRecommended: boolean; viewCount: number
  category?: { name: string; slug: string }
}

type SpecItem = { key: string; value: string }

export default function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params)
  const t = useTranslations("productDetail")
  const tc = useTranslations("common")
  const [product, setProduct] = useState<ProductDetail | null>(null)
  const [related, setRelated] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetch(`/api/public/products/${slug}`)
      .then((r) => r.json())
      .then((json) => {
        if (json.success) {
          setProduct(json.data)
          // Fetch related products of same type
          fetch(`/api/public/products?type=${json.data.type}&pageSize=4`)
            .then((r) => r.json())
            .then((j) => j.success && setRelated(j.data.data.filter((p: any) => p.slug !== slug)))
            .catch(() => {})
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [slug])

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="animate-pulse space-y-8">
          <div className="h-4 bg-gray-100 rounded w-48" />
          <div className="grid lg:grid-cols-2 gap-12">
            <div className="aspect-square bg-gray-100 rounded-2xl" />
            <div className="space-y-4">
              <div className="h-8 bg-gray-100 rounded w-3/4" />
              <div className="h-4 bg-gray-100 rounded w-1/2" />
              <div className="h-20 bg-gray-100 rounded" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">{t("notFound")}</h1>
        <Link href="/products"><Button>{t("goBack")}</Button></Link>
      </div>
    )
  }

  const specs: SpecItem[] = JSON.parse(product.specs || "[]")
  const features: string[] = JSON.parse(product.features || "[]")
  const scenarios: string[] = JSON.parse(product.scenarios || "[]")
  const images: string[] = JSON.parse(product.images || "[]")

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <Breadcrumb items={[
        { label: tc("windowCleanerType"), href: "/products" },
        { label: product.type === "WINDOW_CLEANER" ? tc("windowCleanerType") : tc("lawnMowerType"), href: `/products?type=${product.type}` },
        { label: product.name },
      ]} />

      {/* Product Hero */}
      <div className="grid lg:grid-cols-2 gap-12 mb-16">
        {/* Images */}
        <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}>
          <div className="aspect-square bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl flex items-center justify-center overflow-hidden mb-4">
            {product.thumbnail ? (
              <img src={product.thumbnail} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-4xl font-bold text-blue-300">{t("productImage")}</span>
            )}
          </div>
          {images.length > 0 && (
            <div className="grid grid-cols-4 gap-2">
              {images.map((img, i) => (
                <div key={i} className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Info */}
        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}>
          <div className="flex gap-2 mb-3">
            <Badge variant="secondary">{product.type === "WINDOW_CLEANER" ? tc("windowCleanerType") : tc("lawnMowerType")}</Badge>
            {product.isHot && <Badge className="bg-red-500 text-white border-0">{t("hotTag")}</Badge>}
            {product.isRecommended && <Badge className="bg-blue-500 text-white border-0">{t("recommendedTag")}</Badge>}
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>

          <div className="flex items-center gap-4 text-sm text-gray-500 mb-6">
            {product.model && <span className="flex items-center gap-1"><Package className="w-3.5 h-3.5" /> {t("model")}: {product.model}</span>}
            {product.brand && <span className="flex items-center gap-1"><Tag className="w-3.5 h-3.5" /> {t("brand")}: {product.brand}</span>}
            <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> {t("views", { count: product.viewCount })}</span>
          </div>

          <p className="text-gray-600 leading-relaxed mb-6">{product.description}</p>

          {product.price !== undefined && product.price > 0 && (
            <div className="mb-6">
              <span className="text-3xl font-bold text-red-600">¥{product.price.toLocaleString()}</span>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <Link href="/contact">
              <Button size="lg">{t("consult")}</Button>
            </Link>
            <Link href="/downloads">
              <Button variant="outline" size="lg">
                <Download className="w-4 h-4 mr-2" />{t("downloadManual")}
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="specs" className="mb-16">
        <TabsList className="w-full justify-start border-b rounded-none bg-transparent h-auto p-0 gap-0">
          {[
            { value: "specs", label: t("specs") },
            { value: "features", label: t("features") },
            { value: "scenarios", label: t("scenarios") },
            { value: "content", label: t("detail") },
          ].map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:text-blue-600 px-6 py-3"
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="specs" className="mt-8">
          <Card>
            <CardHeader><CardTitle>{t("specs")}</CardTitle></CardHeader>
            <CardContent>
              {specs.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
                  {specs.map((spec, i) => (
                    <div key={i} className="flex border-b pb-2">
                      <span className="text-gray-500 w-28 shrink-0">{spec.key}</span>
                      <span className="font-medium">{spec.value}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-400">{t("noSpecs")}</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="features" className="mt-8">
          <Card>
            <CardHeader><CardTitle>{t("features")}</CardTitle></CardHeader>
            <CardContent>
              {features.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-3">
                  {features.map((f, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                      <span className="w-2 h-2 bg-blue-600 rounded-full shrink-0" />
                      <span className="text-sm font-medium">{f}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-400">{t("noFeatures")}</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="scenarios" className="mt-8">
          <Card>
            <CardHeader><CardTitle>{t("scenarios")}</CardTitle></CardHeader>
            <CardContent>
              {scenarios.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {scenarios.map((s, i) => (
                    <div key={i} className="aspect-video bg-gray-50 rounded-lg flex items-center justify-center text-gray-600 font-medium hover:bg-gray-100 transition-colors">
                      {s}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-400">{t("noScenarios")}</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="content" className="mt-8">
          <Card>
            <CardContent className="pt-6">
              {product.content ? (
                <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: product.content }} />
              ) : (
                <p className="text-gray-400">{t("noContent")}</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Related Products */}
      {related.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">{t("relatedProducts")}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.slice(0, 4).map((p, i) => (
              <ProductCard key={p.id} {...p} index={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
