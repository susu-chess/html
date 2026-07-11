export const dynamic = "force-dynamic"
import { NextRequest } from "next/server"
import prisma from "@/lib/db"
import { success, getPaginationFromRequest } from "@/lib/api-helpers"
import { localizeNews, localizeCategory } from "@/lib/i18n-helpers"

export async function GET(req: NextRequest) {
  const { page, pageSize, search, sortBy, sortOrder } = getPaginationFromRequest(req)
  const locale = req.nextUrl.searchParams.get("locale") || "zh-CN"

  const where: any = { deletedAt: null, status: "PUBLISHED" }
  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { titleEn: { contains: search, mode: "insensitive" } },
    ]
  }

  const [data, total] = await Promise.all([
    prisma.news.findMany({
      where,
      select: {
        id: true, title: true, titleEn: true, slug: true,
        summary: true, summaryEn: true, thumbnail: true,
        isTop: true, viewCount: true, publishedAt: true,
        category: { select: { name: true, nameEn: true, slug: true } },
      },
      orderBy: [{ isTop: "desc" }, { [sortBy]: sortOrder }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.news.count({ where }),
  ])

  const localized = data.map((item) => ({
    ...localizeNews(item, locale),
    category: item.category ? localizeCategory(item.category, locale) : null,
  }))

  return success({ data: localized, total, page, pageSize, totalPages: Math.ceil(total / pageSize) })
}
