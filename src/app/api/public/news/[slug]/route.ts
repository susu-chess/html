export const dynamic = "force-dynamic"
import { NextRequest } from "next/server"
import prisma from "@/lib/db"
import { success, error } from "@/lib/api-helpers"

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const news = await prisma.news.findFirst({
    where: { slug, deletedAt: null, status: "PUBLISHED" },
    include: { category: true },
  })
  if (!news) return error("新闻不存在", 404)

  await prisma.news.update({ where: { id: news.id }, data: { viewCount: { increment: 1 } } })

  return success(news)
}
