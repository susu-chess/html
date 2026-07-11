export const dynamic = "force-dynamic"
import { NextRequest } from "next/server"
import prisma from "@/lib/db"
import { verifyToken, extractToken } from "@/lib/auth"
import { newsSchema } from "@/lib/validators"
import { success, error, getPaginationFromRequest } from "@/lib/api-helpers"

export async function GET(req: NextRequest) {
  const token = extractToken(req.headers.get("authorization"))
  if (!token || !verifyToken(token)) return error("未登录", 401)

  const { page, pageSize, search, sortBy, sortOrder } = getPaginationFromRequest(req)

  const where: any = { deletedAt: null }
  if (search) {
    where.title = { contains: search, mode: "insensitive" }
  }

  const [data, total] = await Promise.all([
    prisma.news.findMany({
      where,
      include: { category: true },
      orderBy: { [sortBy]: sortOrder },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.news.count({ where }),
  ])

  return success({ data, total, page, pageSize, totalPages: Math.ceil(total / pageSize) })
}

export async function POST(req: Request) {
  const token = extractToken(req.headers.get("authorization"))
  if (!token || !verifyToken(token)) return error("未登录", 401)

  const body = await req.json()
  const validation = newsSchema.safeParse(body)
  if (!validation.success) return error(validation.error.issues[0]?.message || "参数错误")

  const news = await prisma.news.create({ data: validation.data })
  return success(news, "创建成功")
}
