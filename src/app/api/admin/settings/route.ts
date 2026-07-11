export const dynamic = "force-dynamic"
import { NextRequest } from "next/server"
import prisma from "@/lib/db"
import { verifyToken, extractToken } from "@/lib/auth"
import { success, error } from "@/lib/api-helpers"

export async function GET(req: NextRequest) {
  const token = extractToken(req.headers.get("authorization"))
  if (!token || !verifyToken(token)) return error("未登录", 401)
  const settings = await prisma.siteSetting.findMany({ where: { deletedAt: null } })
  const map: Record<string, string> = {}
  settings.forEach((s) => (map[s.key] = s.value))
  return success(map)
}

export async function PUT(req: Request) {
  const token = extractToken(req.headers.get("authorization"))
  if (!token || !verifyToken(token)) return error("未登录", 401)
  const body = await req.json()

  for (const [key, value] of Object.entries(body)) {
    await prisma.siteSetting.upsert({
      where: { key },
      update: { value: String(value) },
      create: { key, value: String(value) },
    })
  }
  return success(null, "保存成功")
}
