export const dynamic = "force-dynamic"
import { NextRequest } from "next/server"
import prisma from "@/lib/db"
import { success } from "@/lib/api-helpers"
import { localizeProduct, localizeNews, localizeDownload } from "@/lib/i18n-helpers"

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") || ""
  const locale = req.nextUrl.searchParams.get("locale") || "zh-CN"
  if (!q.trim()) return success({ products: [], news: [], downloads: [] })

  const keyword = q.trim()
  const whereClause = { contains: keyword, mode: "insensitive" as const }

  const [products, news, downloads] = await Promise.all([
    prisma.product.findMany({
      where: {
        deletedAt: null,
        isActive: true,
        OR: [
          { name: whereClause }, { nameEn: whereClause },
          { description: whereClause }, { descriptionEn: whereClause },
        ],
      },
      select: { id: true, name: true, nameEn: true, slug: true, description: true, descriptionEn: true, type: true, thumbnail: true },
      take: 10,
    }),
    prisma.news.findMany({
      where: {
        deletedAt: null,
        status: "PUBLISHED",
        OR: [
          { title: whereClause }, { titleEn: whereClause },
          { summary: whereClause }, { summaryEn: whereClause },
        ],
      },
      select: { id: true, title: true, titleEn: true, slug: true, summary: true, summaryEn: true, publishedAt: true },
      take: 10,
    }),
    prisma.downloadFile.findMany({
      where: {
        deletedAt: null,
        isActive: true,
        OR: [{ name: whereClause }, { nameEn: whereClause }],
      },
      select: { id: true, name: true, nameEn: true, fileType: true, fileSize: true, fileUrl: true },
      take: 10,
    }),
  ])

  return success({
    products: products.map((p) => localizeProduct(p, locale)),
    news: news.map((n) => localizeNews(n, locale)),
    downloads: downloads.map((d) => localizeDownload(d, locale)),
    total: products.length + news.length + downloads.length,
  })
}
