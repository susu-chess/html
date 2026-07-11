import { z } from "zod"

// ========== Zod Error Helper ==========
/** Extract first error message from Zod v4 safeParse result */
export function getZodErrorMessage(result: { success: false; error: z.ZodError } | { success: true; data: any }): string {
  if (result.success) return "参数错误"
  // Zod v4 uses 'issues' instead of 'errors'
  const issues = (result.error as any).issues || (result.error as any).errors || []
  return issues[0]?.message || "参数错误"
}

// ========== Auth ==========
export const loginSchema = z.object({
  username: z.string().min(1, "请输入用户名"),
  password: z.string().min(1, "请输入密码"),
})

export const changePasswordSchema = z
  .object({
    oldPassword: z.string().min(1, "请输入旧密码"),
    newPassword: z.string().min(6, "新密码至少6位").max(50, "新密码最多50位"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "两次密码不一致",
    path: ["confirmPassword"],
  })

// ========== Admin User ==========
export const createAdminSchema = z.object({
  username: z.string().min(2, "用户名至少2位").max(30, "用户名最多30位"),
  email: z.string().email("请输入有效的邮箱"),
  password: z.string().min(6, "密码至少6位"),
  roleId: z.string().min(1, "请选择角色"),
  avatar: z.string().optional(),
})

export const updateAdminSchema = z.object({
  username: z.string().min(2).max(30).optional(),
  email: z.string().email().optional(),
  password: z.string().min(6).optional(),
  roleId: z.string().optional(),
  avatar: z.string().optional(),
  isActive: z.boolean().optional(),
})

// ========== Product ==========
export const productSchema = z.object({
  name: z.string().min(1, "请输入产品名称"),
  nameEn: z.string().optional(),
  slug: z.string().min(1, "请输入产品标识"),
  description: z.string().optional(),
  descriptionEn: z.string().optional(),
  content: z.string().optional(),
  contentEn: z.string().optional(),
  type: z.enum(["WINDOW_CLEANER", "LAWN_MOWER"]),
  categoryId: z.string().min(1, "请选择分类"),
  model: z.string().optional(),
  brand: z.string().optional(),
  price: z.number().min(0).optional(),
  specs: z.string().optional(),
  specsEn: z.string().optional(),
  features: z.string().optional(),
  featuresEn: z.string().optional(),
  scenarios: z.string().optional(),
  scenariosEn: z.string().optional(),
  videoUrl: z.string().url("请输入有效的URL").optional().or(z.literal("")),
  thumbnail: z.string().optional(),
  images: z.string().optional(),
  isActive: z.boolean().optional(),
  isRecommended: z.boolean().optional(),
  isHot: z.boolean().optional(),
  sort: z.number().int().optional(),
})

// ========== News ==========
export const newsSchema = z.object({
  title: z.string().min(1, "请输入新闻标题"),
  titleEn: z.string().optional(),
  slug: z.string().min(1, "请输入新闻标识"),
  summary: z.string().optional(),
  summaryEn: z.string().optional(),
  content: z.string().optional(),
  contentEn: z.string().optional(),
  thumbnail: z.string().optional(),
  categoryId: z.string().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
  isTop: z.boolean().optional(),
  publishedAt: z.string().optional(),
})

// ========== Banner ==========
export const bannerSchema = z.object({
  title: z.string().min(1, "请输入标题"),
  titleEn: z.string().optional(),
  description: z.string().optional(),
  descriptionEn: z.string().optional(),
  imageUrl: z.string().min(1, "请上传图片"),
  linkUrl: z.string().optional(),
  position: z.enum(["HOME", "PRODUCTS", "DOWNLOADS", "NEWS"]).optional(),
  sort: z.number().int().optional(),
  isActive: z.boolean().optional(),
})

// ========== Download ==========
export const downloadFileSchema = z.object({
  name: z.string().min(1, "请输入文件名"),
  nameEn: z.string().optional(),
  description: z.string().optional(),
  descriptionEn: z.string().optional(),
  fileUrl: z.string().min(1, "请上传文件"),
  fileType: z.enum(["PDF", "DOCX", "ZIP", "IMAGE", "VIDEO"]),
  fileSize: z.number().int().optional(),
  categoryId: z.string().optional(),
  productId: z.string().optional(),
  sort: z.number().int().optional(),
  isActive: z.boolean().optional(),
})

// ========== Category ==========
export const categorySchema = z.object({
  name: z.string().min(1, "请输入分类名称"),
  nameEn: z.string().optional(),
  slug: z.string().min(1, "请输入分类标识"),
  description: z.string().optional(),
  descriptionEn: z.string().optional(),
  type: z.enum(["PRODUCT", "DOWNLOAD", "NEWS"]),
  parentId: z.string().optional(),
  sort: z.number().int().optional(),
  isActive: z.boolean().optional(),
})

// ========== Contact ==========
export const contactSchema = z.object({
  companyName: z.string().optional(),
  companyNameEn: z.string().optional(),
  address: z.string().optional(),
  addressEn: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email("请输入有效的邮箱").optional().or(z.literal("")),
  workingHours: z.string().optional(),
  workingHoursEn: z.string().optional(),
  mapCoordinates: z.string().optional(),
  qrCodeUrl: z.string().optional(),
})

// ========== Message ==========
export const messageSchema = z.object({
  name: z.string().min(1, "请输入姓名"),
  email: z.string().email("请输入有效的邮箱"),
  phone: z.string().optional(),
  company: z.string().optional(),
  content: z.string().min(1, "请输入留言内容").max(2000, "留言内容最多2000字"),
})

// ========== Settings ==========
export const siteSettingSchema = z.object({
  key: z.string().min(1),
  value: z.string(),
  description: z.string().optional(),
})

// ========== Types ==========
export type LoginInput = z.infer<typeof loginSchema>
export type CreateAdminInput = z.infer<typeof createAdminSchema>
export type UpdateAdminInput = z.infer<typeof updateAdminSchema>
export type ProductInput = z.infer<typeof productSchema>
export type NewsInput = z.infer<typeof newsSchema>
export type BannerInput = z.infer<typeof bannerSchema>
export type DownloadFileInput = z.infer<typeof downloadFileSchema>
export type CategoryInput = z.infer<typeof categorySchema>
export type ContactInput = z.infer<typeof contactSchema>
export type MessageInput = z.infer<typeof messageSchema>
