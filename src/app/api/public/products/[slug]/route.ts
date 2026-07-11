export const dynamic = "force-dynamic"
import { NextRequest } from "next/server"
import prisma from "@/lib/db"
import { success } from "@/lib/api-helpers"
import { localizeProduct, localizeCategory } from "@/lib/i18n-helpers"

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  const locale = req.nextUrl.searchParams.get("locale") || "zh-CN"

  const product = await prisma.product.findFirst({
    where: { slug, deletedAt: null, isActive: true },
    include: {
      category: { select: { name: true, nameEn: true, slug: true } },
    },
  })

  if (!product) return success(null)

  const localized = localizeProduct(product, locale)
  localized.category = product.category ? localizeCategory(product.category, locale) : null

  return success(localized)
}
