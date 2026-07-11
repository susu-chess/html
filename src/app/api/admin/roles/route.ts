export const dynamic = "force-dynamic"
import { NextRequest } from "next/server"
import prisma from "@/lib/db"
import { verifyToken, extractToken } from "@/lib/auth"
import { success, error } from "@/lib/api-helpers"

export async function GET(req: NextRequest) {
  const token = extractToken(req.headers.get("authorization"))
  if (!token || !verifyToken(token)) return error("未登录", 401)
  const data = await prisma.role.findMany({
    where: { deletedAt: null },
    include: { admins: { select: { id: true } } },
    orderBy: { createdAt: "asc" },
  })
  return success(
    data.map((r) => ({
      id: r.id,
      name: r.name,
      label: r.label,
      description: r.description,
      permissions: JSON.parse(r.permissions || "[]"),
      adminCount: r.admins.length,
    }))
  )
}
