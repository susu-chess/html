export const dynamic = "force-dynamic"
import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import prisma from "@/lib/db"
import { signToken, comparePassword } from "@/lib/auth"
import { loginSchema } from "@/lib/validators"
import { success, error } from "@/lib/api-helpers"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const validation = loginSchema.safeParse(body)

    if (!validation.success) {
      return error(validation.error.issues[0]?.message || "参数错误")
    }

    const { username, password } = validation.data

    // Find admin
    const admin = await prisma.admin.findFirst({
      where: {
        username,
        isActive: true,
        deletedAt: null,
      },
      include: { role: true },
    })

    if (!admin) {
      return error("用户名或密码错误", 401)
    }

    // Verify password
    const isValid = await comparePassword(password, admin.password)
    if (!isValid) {
      return error("用户名或密码错误", 401)
    }

    // Parse permissions from role
    let permissions: string[] = []
    try {
      permissions = JSON.parse(admin.role.permissions || "[]")
    } catch {
      // ignore parse error
    }

    // Sign JWT
    const token = signToken({
      id: admin.id,
      username: admin.username,
      role: admin.role.name as "SUPER_ADMIN" | "ADMIN" | "EDITOR",
      permissions: permissions as any[],
    })

    // Update lastLoginAt
    await prisma.admin.update({
      where: { id: admin.id },
      data: { lastLoginAt: new Date() },
    })

    // Set cookie
    const cookieStore = await cookies()
    cookieStore.set("admin_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    })

    // Log operation
    await prisma.operationLog.create({
      data: {
        adminId: admin.id,
        action: "LOGIN",
        target: "Auth",
        detail: `管理员 ${admin.username} 登录成功`,
        ip: req.headers.get("x-forwarded-for") || "127.0.0.1",
      },
    })

    return success({
      token,
      admin: {
        id: admin.id,
        username: admin.username,
        email: admin.email,
        avatar: admin.avatar,
        role: admin.role.name,
        permissions,
      },
    })
  } catch (e) {
    console.error("Login error:", e)
    return error("登录失败，请重试", 500)
  }
}
