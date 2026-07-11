export const dynamic = "force-dynamic"
import { NextRequest } from "next/server"
import prisma from "@/lib/db"
import { verifyToken, extractToken } from "@/lib/auth"
import { contactSchema } from "@/lib/validators"
import { success, error } from "@/lib/api-helpers"

export async function GET(req: NextRequest) {
  const token = extractToken(req.headers.get("authorization"))
  if (!token || !verifyToken(token)) return error("未登录", 401)
  const data = await prisma.contact.findFirst({ where: { deletedAt: null } })
  return success(data)
}

export async function PUT(req: Request) {
  const token = extractToken(req.headers.get("authorization"))
  if (!token || !verifyToken(token)) return error("未登录", 401)
  const body = await req.json()
  const validation = contactSchema.safeParse(body)
  if (!validation.success) return error(validation.error.issues[0]?.message || "参数错误")

  const existing = await prisma.contact.findFirst({ where: { deletedAt: null } })
  if (existing) {
    const updated = await prisma.contact.update({ where: { id: existing.id }, data: validation.data })
    return success(updated, "更新成功")
  }
  const created = await prisma.contact.create({ data: validation.data })
  return success(created, "保存成功")
}
