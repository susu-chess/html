export const dynamic = "force-dynamic"
import { NextRequest } from "next/server"
import prisma from "@/lib/db"
import { verifyToken, extractToken } from "@/lib/auth"
import { success, error } from "@/lib/api-helpers"

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const token = extractToken(req.headers.get("authorization"))
  if (!token || !verifyToken(token)) return error("未登录", 401)
  const { id } = await params
  const body = await req.json()

  const data: any = {}
  if (body.label !== undefined) data.label = body.label
  if (body.description !== undefined) data.description = body.description
  if (body.permissions !== undefined) data.permissions = JSON.stringify(body.permissions)

  const role = await prisma.role.update({ where: { id }, data })
  return success({ ...role, permissions: JSON.parse(role.permissions || "[]") }, "更新成功")
}
