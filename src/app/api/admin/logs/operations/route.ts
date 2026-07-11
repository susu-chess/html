export const dynamic = "force-dynamic"
import { NextRequest } from "next/server"
import prisma from "@/lib/db"
import { verifyToken, extractToken } from "@/lib/auth"
import { success, error, getPaginationFromRequest } from "@/lib/api-helpers"

export async function GET(req: NextRequest) {
  const token = extractToken(req.headers.get("authorization"))
  if (!token || !verifyToken(token)) return error("未登录", 401)

  const { page, pageSize } = getPaginationFromRequest(req)
  const [data, total] = await Promise.all([
    prisma.operationLog.findMany({
      where: { deletedAt: null },
      include: { admin: { select: { username: true } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.operationLog.count({ where: { deletedAt: null } }),
  ])
  return success({ data, total, page, pageSize, totalPages: Math.ceil(total / pageSize) })
}
