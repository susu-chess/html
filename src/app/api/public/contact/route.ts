export const dynamic = "force-dynamic"
import { NextRequest } from "next/server"
import prisma from "@/lib/db"
import { success } from "@/lib/api-helpers"
import { localizeContact } from "@/lib/i18n-helpers"

export async function GET(req: NextRequest) {
  const locale = req.nextUrl.searchParams.get("locale") || "zh-CN"
  const contact = await prisma.contact.findFirst({ where: { deletedAt: null } })
  if (!contact) return success(null)
  return success(localizeContact(contact, locale))
}
