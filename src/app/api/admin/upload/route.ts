export const dynamic = "force-dynamic"

import { NextRequest } from "next/server"
import { writeFile, mkdir } from "fs/promises"
import path from "path"
import prisma from "@/lib/db"
import { verifyToken, extractToken } from "@/lib/auth"
import { success, error } from "@/lib/api-helpers"
import { slugify } from "@/lib/utils"

// ============================================================
// Allowed file types (extension → MIME prefix mapping)
// ============================================================
const ALLOWED_MIME: Record<string, string[]> = {
  jpg: ["image/jpeg"],
  jpeg: ["image/jpeg"],
  png: ["image/png"],
  webp: ["image/webp"],
  gif: ["image/gif"],
  svg: ["image/svg+xml"],
  pdf: ["application/pdf"],
  docx: ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
  xlsx: ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
  zip: ["application/zip", "application/x-zip-compressed"],
  mp4: ["video/mp4"],
}

// Dangerous extensions — block regardless
const BLOCKED_EXTENSIONS = ["exe", "bat", "sh", "cmd", "php", "py", "rb", "pl", "js", "ts", "dll", "so"]

function isExtensionAllowed(ext: string): boolean {
  return ext in ALLOWED_MIME
}

function isMimeAllowed(ext: string, mimeType: string): boolean {
  if (!(ext in ALLOWED_MIME)) return false
  const allowed = ALLOWED_MIME[ext]
  return allowed.some((m) => mimeType.startsWith(m.split("/")[0] + "/"))
}

function sanitizeDir(dir: string): string {
  // Prevent path traversal: only allow alphanumeric, hyphens, underscores
  const sanitized = dir.replace(/[^a-zA-Z0-9\-_/]/g, "").replace(/\/+/g, "/")
  // Prevent going above uploads/
  const clean = sanitized.replace(/\.\./g, "").replace(/^\//, "")
  return clean || "general"
}

// ============================================================
// GET – List uploaded files (with pagination)
// ============================================================
export async function GET(req: NextRequest) {
  const token = extractToken(req.headers.get("authorization"))
  if (!token || !verifyToken(token)) return error("未登录", 401)

  const { searchParams } = new URL(req.url)
  const page = Math.max(1, parseInt(searchParams.get("page") || "1"))
  const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get("pageSize") || "20")))
  const type = searchParams.get("type") || undefined

  const where: any = { deletedAt: null }
  if (type) where.mimeType = { startsWith: type + "/" }

  const [data, total] = await Promise.all([
    prisma.uploadFile.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.uploadFile.count({ where }),
  ])

  return success({ data, total, page, pageSize, totalPages: Math.ceil(total / pageSize) })
}

// ============================================================
// POST – Upload single file
// ============================================================
export async function POST(req: NextRequest) {
  const token = extractToken(req.headers.get("authorization"))
  if (!token || !verifyToken(token)) return error("未登录", 401)

  const payload = verifyToken(token!)

  try {
    const formData = await req.formData()
    const file = formData.get("file") as File | null
    const dir = sanitizeDir((formData.get("dir") as string) || "general")
    const customName = (formData.get("name") as string) || undefined

    if (!file) return error("请选择文件")

    const ext = file.name.split(".").pop()?.toLowerCase() || ""
    const originalBase = file.name.replace(/\.[^.]+$/, "")

    // 1. Block dangerous extensions
    if (BLOCKED_EXTENSIONS.includes(ext)) {
      return error(".${ext} 文件类型不允许上传")
    }

    // 2. Validate extension
    if (!isExtensionAllowed(ext)) {
      return error(`不支持的文件类型: .${ext}`)
    }

    // 3. Validate MIME (best-effort — some browsers don't send proper MIME)
    if (file.type && !isMimeAllowed(ext, file.type)) {
      // Only warn if MIME doesn't match — don't block since browser MIME can be unreliable
      console.warn(`Upload: MIME mismatch for ${file.name}: got ${file.type}, expected ${ALLOWED_MIME[ext].join(", ")}`)
    }

    // 4. Validate size
    const maxSize = parseInt(process.env.NEXT_PUBLIC_UPLOAD_MAX_SIZE || "10485760")
    if (file.size > maxSize) {
      const maxMB = Math.round(maxSize / 1024 / 1024)
      return error(`文件大小超过限制 (${maxMB}MB)`)
    }

    // 5. Generate safe unique filename
    const safeName = customName || slugify(originalBase)
    const uniqueName = `${Date.now()}-${safeName}.${ext}`
    const uploadDir = path.join(process.cwd(), "public", "uploads", dir)

    await mkdir(uploadDir, { recursive: true })

    // 6. Write file to disk
    const buffer = Buffer.from(await file.arrayBuffer())
    const filePath = path.join(uploadDir, uniqueName)
    await writeFile(filePath, buffer)

    const fileUrl = `/uploads/${dir}/${uniqueName}`

    // 7. Persist to database
    const uploadFile = await prisma.uploadFile.create({
      data: {
        filename: uniqueName,
        originalName: file.name,
        mimeType: file.type || "application/octet-stream",
        fileSize: file.size,
        fileUrl,
        filePath,
        createdBy: payload?.id,
      },
    })

    // 8. Record operation log
    await prisma.operationLog.create({
      data: {
        adminId: payload!.id,
        action: "UPLOAD",
        target: "UploadFile",
        targetId: uploadFile.id,
        detail: `上传文件: ${file.name} (${Math.round(file.size / 1024)}KB)`,
        ip: req.headers.get("x-forwarded-for") || "127.0.0.1",
      },
    }).catch(() => {})

    return success(uploadFile, "上传成功")
  } catch (e) {
    console.error("Upload error:", e)
    return error("上传失败，请重试", 500)
  }
}
