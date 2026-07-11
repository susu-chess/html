export const dynamic = "force-dynamic"
import { NextRequest } from "next/server"
import prisma from "@/lib/db"
import { success } from "@/lib/api-helpers"
import { localizeBanner } from "@/lib/i18n-helpers"

export async function GET(req: NextRequest) {
  const position = req.nextUrl.searchParams.get("position") || undefined
  const locale = req.nextUrl.searchParams.get("locale") || "zh-CN"

  const where: any = { deletedAt: null, isActive: true }
  if (position) where.position = position

  const banners = await prisma.banner.findMany({
    where,
    orderBy: { sort: "asc" },
  })

  return success(banners.map((b) => localizeBanner(b, locale)))
}
