export const dynamic = "force-dynamic"
import { NextRequest } from "next/server"
import prisma from "@/lib/db"
import { success } from "@/lib/api-helpers"

export async function GET(req: NextRequest) {
  const position = req.nextUrl.searchParams.get("position") || undefined
  const where: any = { deletedAt: null, isActive: true }
  if (position) where.position = position

  const data = await prisma.banner.findMany({
    where,
    orderBy: { sort: "asc" },
  })
  return success(data)
}
