export const dynamic = "force-dynamic"
import { NextRequest } from "next/server"
import prisma from "@/lib/db"
import { verifyToken, extractToken } from "@/lib/auth"
import { newsSchema } from "@/lib/validators"
import { success, error } from "@/lib/api-helpers"

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const token = extractToken(req.headers.get("authorization"))
  if (!token || !verifyToken(token)) return error("未登录", 401)
  const { id } = await params
  const news = await prisma.news.findFirst({ where: { id, deletedAt: null }, include: { category: true } })
  if (!news) return error("新闻不存在", 404)
  return success(news)
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const token = extractToken(req.headers.get("authorization"))
  if (!token || !verifyToken(token)) return error("未登录", 401)
  const { id } = await params
  const body = await req.json()
  const validation = newsSchema.partial().safeParse(body)
  if (!validation.success) return error(validation.error.issues[0]?.message || "参数错误")
  const news = await prisma.news.update({ where: { id }, data: validation.data })
  return success(news, "更新成功")
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const token = extractToken(req.headers.get("authorization"))
  if (!token || !verifyToken(token)) return error("未登录", 401)
  const { id } = await params
  await prisma.news.update({ where: { id }, data: { deletedAt: new Date() } })
  return success(null, "删除成功")
}
