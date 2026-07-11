export const dynamic = "force-dynamic"
import prisma from "@/lib/db"
import { messageSchema } from "@/lib/validators"
import { success, error } from "@/lib/api-helpers"

export async function POST(req: Request) {
  const body = await req.json()
  const validation = messageSchema.safeParse(body)
  if (!validation.success) return error(validation.error.issues[0]?.message || "参数错误")

  const message = await prisma.message.create({ data: validation.data })
  return success({ id: message.id }, "留言提交成功，我们会尽快与您联系！")
}
