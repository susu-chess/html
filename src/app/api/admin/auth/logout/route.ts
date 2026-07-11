export const dynamic = "force-dynamic"
import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { success } from "@/lib/api-helpers"

export async function POST() {
  try {
    const cookieStore = await cookies()
    cookieStore.delete("admin_token")

    return success(null, "已退出登录")
  } catch {
    return success(null, "已退出登录")
  }
}
