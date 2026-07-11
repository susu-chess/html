import { NextRequest } from "next/server"
import prisma from "@/lib/db"
import { success } from "@/lib/api-helpers"
export const dynamic = "force-dynamic"

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const type = searchParams.get("type") || undefined
  const page = Math.max(1, parseInt(searchParams.get("page") || "1"))
  const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get("pageSize") || "20")))
  const sort = searchParams.get("sort") || "downloadCount"
  const search = searchParams.get("search") || undefined

  const where: any = { deletedAt: null, isActive: true }
  if (type) where.fileType = type
  if (search) where.name = { contains: search, mode: "insensitive" }

  const orderBy: any = sort === "downloadCount"
    ? { downloadCount: "desc" }
    : sort === "newest"
      ? { createdAt: "desc" }
      : { sort: "asc" }

  const [data, total] = await Promise.all([
    prisma.downloadFile.findMany({
      where,
      select: {
        id: true, name: true, description: true, fileUrl: true,
        fileType: true, fileSize: true, downloadCount: true,
        createdAt: true,
        product: { select: { id: true, name: true, slug: true } },
        category: { select: { name: true, slug: true } },
      },
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.downloadFile.count({ where }),
  ])

  // Hot downloads (top 5)
  const hot = await prisma.downloadFile.findMany({
    where: { deletedAt: null, isActive: true },
    select: {
      id: true, name: true, description: true, fileUrl: true,
      fileType: true, fileSize: true, downloadCount: true,
    },
    orderBy: { downloadCount: "desc" },
    take: 5,
  })

  // Download stats
  const stats = await prisma.downloadFile.aggregate({
    _sum: { downloadCount: true },
    _count: true,
    where: { deletedAt: null },
  })

  return success({
    data,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
    hot,
    stats: {
      totalFiles: stats._count,
      totalDownloads: stats._sum.downloadCount || 0,
    },
  })
}
