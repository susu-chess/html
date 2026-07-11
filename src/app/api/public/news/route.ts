export const dynamic = "force-dynamic"
import { NextRequest } from "next/server"
import prisma from "@/lib/db"
import { success, getPaginationFromRequest } from "@/lib/api-helpers"

export async function GET(req: NextRequest) {
  const { page, pageSize, search } = getPaginationFromRequest(req)

  const where: any = { deletedAt: null, status: "PUBLISHED" }
  if (search) where.title = { contains: search, mode: "insensitive" }

  const [data, total] = await Promise.all([
    prisma.news.findMany({
      where,
      select: {
        id: true, title: true, slug: true, summary: true, thumbnail: true,
        isTop: true, viewCount: true, publishedAt: true,
        category: { select: { name: true, slug: true } },
      },
      orderBy: [{ isTop: "desc" }, { publishedAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.news.count({ where }),
  ])

  return success({ data, total, page, pageSize, totalPages: Math.ceil(total / pageSize) })
}
