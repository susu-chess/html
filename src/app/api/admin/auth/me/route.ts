export const dynamic = "force-dynamic"
import { NextResponse } from "next/server"
import prisma from "@/lib/db"
import { verifyToken, extractToken } from "@/lib/auth"
import { success, error } from "@/lib/api-helpers"

export async function GET(req: Request) {
  try {
    const token = extractToken(req.headers.get("authorization"))

    if (!token) {
      return error("未登录", 401)
    }

    const payload = verifyToken(token)
    if (!payload) {
      return error("登录已过期，请重新登录", 401)
    }

    const admin = await prisma.admin.findUnique({
      where: { id: payload.id },
      include: { role: true },
    })

    if (!admin || !admin.isActive) {
      return error("账号已被禁用或不存在", 403)
    }

    let permissions: string[] = []
    try {
      permissions = JSON.parse(admin.role.permissions || "[]")
    } catch {
      // ignore
    }

    return success({
      id: admin.id,
      username: admin.username,
      email: admin.email,
      avatar: admin.avatar,
      role: admin.role.name,
      permissions,
    })
  } catch (e) {
    console.error("Auth me error:", e)
    return error("获取用户信息失败", 500)
  }
}
