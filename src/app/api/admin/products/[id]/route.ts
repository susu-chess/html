export const dynamic = "force-dynamic"
import { NextRequest } from "next/server"
import prisma from "@/lib/db"
import { verifyToken, extractToken } from "@/lib/auth"
import { productSchema } from "@/lib/validators"
import { success, error } from "@/lib/api-helpers"

// GET — Single product
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const token = extractToken(req.headers.get("authorization"))
  if (!token || !verifyToken(token)) return error("未登录", 401)

  const { id } = await params
  const product = await prisma.product.findFirst({
    where: { id, deletedAt: null },
    include: { category: true },
  })
  if (!product) return error("产品不存在", 404)
  return success(product)
}

// PUT — Update product
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const token = extractToken(req.headers.get("authorization"))
  if (!token || !verifyToken(token)) return error("未登录", 401)

  const { id } = await params
  const body = await req.json()
  const validation = productSchema.partial().safeParse(body)

  if (!validation.success) {
    return error(validation.error.issues[0]?.message || "参数错误")
  }

  const product = await prisma.product.update({
    where: { id },
    data: validation.data,
  })
  return success(product, "更新成功")
}

// DELETE — Soft delete product
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const token = extractToken(req.headers.get("authorization"))
  if (!token || !verifyToken(token)) return error("未登录", 401)

  const { id } = await params
  await prisma.product.update({
    where: { id },
    data: { deletedAt: new Date() },
  })
  return success(null, "删除成功")
}
