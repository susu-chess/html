export const dynamic = "force-dynamic"
import { NextRequest } from "next/server"
import prisma from "@/lib/db"
import { verifyToken, extractToken } from "@/lib/auth"
import { updateAdminSchema } from "@/lib/validators"
import { success, error } from "@/lib/api-helpers"
import { hashPassword } from "@/lib/auth"

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const token = extractToken(req.headers.get("authorization"))
  if (!token || !verifyToken(token)) return error("未登录", 401)
  const { id } = await params
  const body = await req.json()
  const validation = updateAdminSchema.safeParse(body)
  if (!validation.success) return error(validation.error.issues[0]?.message || "参数错误")

  const data: any = { ...validation.data }
  if (data.password) {
    data.password = await hashPassword(data.password)
  }

  const admin = await prisma.admin.update({ where: { id }, data, include: { role: true } })
  return success({ id: admin.id, username: admin.username, email: admin.email, role: admin.role.name }, "更新成功")
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const token = extractToken(req.headers.get("authorization"))
  if (!token || !verifyToken(token)) return error("未登录", 401)
  const { id } = await params
  await prisma.admin.update({ where: { id }, data: { deletedAt: new Date(), isActive: false } })
  return success(null, "删除成功")
}
