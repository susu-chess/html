export const dynamic = "force-dynamic"
import { NextRequest } from "next/server"
import prisma from "@/lib/db"
import { verifyToken, extractToken } from "@/lib/auth"
import { productSchema } from "@/lib/validators"
import { success, error, getPaginationFromRequest } from "@/lib/api-helpers"

// GET — List products
export async function GET(req: NextRequest) {
  const token = extractToken(req.headers.get("authorization"))
  if (!token || !verifyToken(token)) {
    return error("未登录", 401)
  }

  const { page, pageSize, search, sortBy, sortOrder } = getPaginationFromRequest(req)
  const type = req.nextUrl.searchParams.get("type") || undefined

  const where: any = { deletedAt: null }
  if (type) where.type = type
  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { model: { contains: search, mode: "insensitive" } },
    ]
  }

  const [data, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { category: true },
      orderBy: { [sortBy]: sortOrder },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.product.count({ where }),
  ])

  return success({ data, total, page, pageSize, totalPages: Math.ceil(total / pageSize) })
}

// POST — Create product
export async function POST(req: Request) {
  const token = extractToken(req.headers.get("authorization"))
  if (!token || !verifyToken(token)) {
    return error("未登录", 401)
  }

  const body = await req.json()
  const validation = productSchema.safeParse(body)

  if (!validation.success) {
    return error(validation.error.issues[0]?.message || "参数错误")
  }

  const product = await prisma.product.create({ data: validation.data })
  return success(product, "创建成功")
}
