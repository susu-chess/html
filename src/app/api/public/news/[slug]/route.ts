export const dynamic = "force-dynamic"
import { NextRequest } from "next/server"
import prisma from "@/lib/db"
import { success } from "@/lib/api-helpers"
import { localizeNews, localizeCategory } from "@/lib/i18n-helpers"

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  const locale = req.nextUrl.searchParams.get("locale") || "zh-CN"

  const news = await prisma.news.findFirst({
    where: { slug, deletedAt: null, status: "PUBLISHED" },
    include: {
      category: { select: { name: true, nameEn: true, slug: true } },
    },
  })

  if (!news) return success(null)

  const localized = localizeNews(news, locale)
  localized.category = news.category ? localizeCategory(news.category, locale) : null

  return success(localized)
}
