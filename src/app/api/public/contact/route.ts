export const dynamic = "force-dynamic"
import prisma from "@/lib/db"
import { success } from "@/lib/api-helpers"

export async function GET() {
  const data = await prisma.contact.findFirst({ where: { deletedAt: null } })
  return success(data)
}
