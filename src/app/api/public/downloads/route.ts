import { NextRequest } from "next/server"
import prisma from "@/lib/db"
import { success } from "@/lib/api-helpers"
import { localizeDownload, localizeCategory, localizeProduct } from "@/lib/i18n-helpers"

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams
  const locale = sp.get("locale") || "zh-CN"
  const page = parseInt(sp.get("page") || "1")
  const pageSize = parseInt(sp.get("pageSize") || "20")
  const type = sp.get("type") || undefined
  const search = sp.get("search") || undefined
  const sort = sp.get("sort") || "downloadCount"

  const where: any = { deletedAt: null, isActive: true }
  if (type) where.fileType = type
  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { nameEn: { contains: search, mode: "insensitive" } },
    ]
  }

  const orderBy: any = sort === "newest"
    ? { createdAt: "desc" as const }
    : { downloadCount: "desc" as const }

  const [data, total] = await Promise.all([
    prisma.downloadFile.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        product: { select: { id: true, name: true, nameEn: true, slug: true } },
        category: { select: { name: true, nameEn: true, slug: true } },
      },
    }),
    prisma.downloadFile.count({ where }),
  ])

  const localized = data.map((item) => ({
    ...localizeDownload(item, locale),
    product: item.product ? localizeProduct(item.product, locale) : null,
    category: item.category ? localizeCategory(item.category, locale) : null,
  }))

  const hot = await prisma.downloadFile.findMany({
    where: { deletedAt: null, isActive: true },
    orderBy: { downloadCount: "desc" },
    take: 5,
  })

  return success({
    data: localized,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
    hot: hot.map((h) => localizeDownload(h, locale)),
    stats: {
      totalFiles: total,
      totalDownloads: hot.reduce((s, h) => s + h.downloadCount, 0),
    },
  })
}
