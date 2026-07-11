export const dynamic = "force-dynamic"
import { NextRequest } from "next/server"
import prisma from "@/lib/db"
import { success, error } from "@/lib/api-helpers"

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const file = await prisma.downloadFile.findFirst({ where: { id, deletedAt: null, isActive: true } })
  if (!file) return error("文件不存在", 404)

  await prisma.downloadFile.update({
    where: { id },
    data: { downloadCount: { increment: 1 } },
  })

  return success({ fileUrl: file.fileUrl, downloadCount: file.downloadCount + 1 })
}
