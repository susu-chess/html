export const dynamic = "force-dynamic"
import { NextRequest } from "next/server"
import prisma from "@/lib/db"
import { success } from "@/lib/api-helpers"

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") || ""
  if (!q.trim()) return success({ products: [], news: [], downloads: [] })

  const keyword = q.trim()
  const whereClause = { contains: keyword, mode: "insensitive" as const }

  const [products, news, downloads] = await Promise.all([
    prisma.product.findMany({
      where: {
        deletedAt: null,
        isActive: true,
        OR: [{ name: whereClause }, { description: whereClause }],
      },
      select: { id: true, name: true, slug: true, description: true, type: true, thumbnail: true },
      take: 10,
    }),
    prisma.news.findMany({
      where: {
        deletedAt: null,
        status: "PUBLISHED",
        OR: [{ title: whereClause }, { summary: whereClause }],
      },
      select: { id: true, title: true, slug: true, summary: true, publishedAt: true },
      take: 10,
    }),
    prisma.downloadFile.findMany({
      where: {
        deletedAt: null,
        isActive: true,
        name: whereClause,
      },
      select: { id: true, name: true, fileType: true, fileSize: true, fileUrl: true },
      take: 10,
    }),
  ])

  return success({ products, news, downloads, total: products.length + news.length + downloads.length })
}
