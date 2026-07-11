export const dynamic = "force-dynamic"
import { NextRequest } from "next/server"
import prisma from "@/lib/db"
import { verifyToken, extractToken } from "@/lib/auth"
import { createAdminSchema } from "@/lib/validators"
import { success, error } from "@/lib/api-helpers"
import { hashPassword } from "@/lib/auth"

export async function GET(req: NextRequest) {
  const token = extractToken(req.headers.get("authorization"))
  if (!token || !verifyToken(token)) return error("未登录", 401)

  const data = await prisma.admin.findMany({
    where: { deletedAt: null },
    include: { role: true },
    orderBy: { createdAt: "desc" },
  })
  return success(
    data.map((a) => ({
      id: a.id,
      username: a.username,
      email: a.email,
      avatar: a.avatar,
      role: a.role.name,
      roleId: a.roleId,
      isActive: a.isActive,
      lastLoginAt: a.lastLoginAt,
      createdAt: a.createdAt,
    }))
  )
}

export async function POST(req: Request) {
  const token = extractToken(req.headers.get("authorization"))
  if (!token || !verifyToken(token)) return error("未登录", 401)

  const body = await req.json()
  const validation = createAdminSchema.safeParse(body)
  if (!validation.success) return error(validation.error.issues[0]?.message || "参数错误")

  const hashedPassword = await hashPassword(validation.data.password)
  const admin = await prisma.admin.create({
    data: { ...validation.data, password: hashedPassword },
    include: { role: true },
  })
  return success(
    { id: admin.id, username: admin.username, email: admin.email, role: admin.role.name },
    "创建成功"
  )
}
