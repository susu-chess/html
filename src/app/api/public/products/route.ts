export const dynamic = "force-dynamic"
import { NextRequest } from "next/server"
import prisma from "@/lib/db"
import { success, getPaginationFromRequest } from "@/lib/api-helpers"

export async function GET(req: NextRequest) {
  const { page, pageSize, search, sortBy, sortOrder } = getPaginationFromRequest(req)
  const type = req.nextUrl.searchParams.get("type") || undefined
  const category = req.nextUrl.searchParams.get("category") || undefined
  const isHot = req.nextUrl.searchParams.get("isHot")
  const isRecommended = req.nextUrl.searchParams.get("isRecommended")

  const where: any = { deletedAt: null, isActive: true }
  if (type) where.type = type
  if (category) where.category = { slug: category }
  if (isHot === "true") where.isHot = true
  if (isRecommended === "true") where.isRecommended = true
  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
    ]
  }

  const [data, total] = await Promise.all([
    prisma.product.findMany({
      where,
      select: {
        id: true, name: true, slug: true, description: true, type: true, thumbnail: true,
        model: true, brand: true, price: true, isHot: true, isRecommended: true,
        viewCount: true, createdAt: true, category: { select: { name: true, slug: true } },
      },
      orderBy: { [sortBy]: sortOrder },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.product.count({ where }),
  ])

  return success({ data, total, page, pageSize, totalPages: Math.ceil(total / pageSize) })
}
