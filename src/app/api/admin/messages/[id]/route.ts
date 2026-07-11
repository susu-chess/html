export const dynamic = "force-dynamic"
import { NextRequest } from "next/server"
import prisma from "@/lib/db"
import { verifyToken, extractToken } from "@/lib/auth"
import { success, error } from "@/lib/api-helpers"

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const token = extractToken(req.headers.get("authorization"))
  if (!token || !verifyToken(token)) return error("未登录", 401)
  const { id } = await params
  const body = await req.json()
  const message = await prisma.message.update({ where: { id }, data: body })
  return success(message)
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const token = extractToken(req.headers.get("authorization"))
  if (!token || !verifyToken(token)) return error("未登录", 401)
  const { id } = await params
  await prisma.message.update({ where: { id }, data: { deletedAt: new Date() } })
  return success(null, "删除成功")
}
