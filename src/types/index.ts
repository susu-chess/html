// ========== 通用类型 ==========
export type BaseEntity = {
  id: string
  createdAt: Date
  updatedAt: Date
  deletedAt: Date | null
}

// ========== 用户 & 权限 ==========
export type Role = 'SUPER_ADMIN' | 'ADMIN' | 'EDITOR'

export type Permission =
  | 'dashboard:view'
  | 'products:view'
  | 'products:create'
  | 'products:edit'
  | 'products:delete'
  | 'news:view'
  | 'news:create'
  | 'news:edit'
  | 'news:delete'
  | 'banners:view'
  | 'banners:create'
  | 'banners:edit'
  | 'banners:delete'
  | 'contacts:view'
  | 'contacts:edit'
  | 'messages:view'
  | 'messages:delete'
  | 'admins:view'
  | 'admins:create'
  | 'admins:edit'
  | 'admins:delete'
  | 'roles:view'
  | 'roles:edit'
  | 'settings:view'
  | 'settings:edit'
  | 'logs:view'
  | 'downloads:view'
  | 'downloads:create'
  | 'downloads:edit'
  | 'downloads:delete'

export type AdminUser = BaseEntity & {
  username: string
  email: string
  password: string
  avatar?: string
  role: Role
  roleId: string
  isActive: boolean
  lastLoginAt?: Date
}

export type UserRole = BaseEntity & {
  name: Role
  label: string
  permissions: Permission[]
  description?: string
}

// ========== 分类 ==========
export type CategoryType = 'PRODUCT' | 'DOWNLOAD' | 'NEWS'

export type Category = BaseEntity & {
  name: string
  slug: string
  description?: string
  type: CategoryType
  parentId?: string
  sort: number
  isActive: boolean
}

// ========== 产品 ==========
export type ProductType = 'WINDOW_CLEANER' | 'LAWN_MOWER'

export type Product = BaseEntity & {
  name: string
  slug: string
  description: string
  content: string
  type: ProductType
  categoryId: string
  model?: string
  brand?: string
  price?: number
  specs?: ProductSpec[]
  features?: string[]
  scenarios?: string[]
  videoUrl?: string
  thumbnail: string
  images: string[]
  isActive: boolean
  isRecommended: boolean
  isHot: boolean
  sort: number
  viewCount: number
}

export type ProductSpec = {
  key: string
  value: string
}

// ========== 下载文件 ==========
export type DownloadFile = BaseEntity & {
  name: string
  description?: string
  fileUrl: string
  fileType: 'PDF' | 'DOCX' | 'ZIP' | 'IMAGE' | 'VIDEO'
  fileSize: number
  categoryId?: string
  productId?: string
  downloadCount: number
  isActive: boolean
  sort: number
}

// ========== Banner ==========
export type Banner = BaseEntity & {
  title: string
  description?: string
  imageUrl: string
  linkUrl?: string
  isActive: boolean
  sort: number
  position: 'HOME' | 'PRODUCTS' | 'DOWNLOADS' | 'NEWS'
}

// ========== 新闻 ==========
export type NewsStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'

export type News = BaseEntity & {
  title: string
  slug: string
  summary?: string
  content: string
  thumbnail?: string
  categoryId?: string
  status: NewsStatus
  isTop: boolean
  viewCount: number
  publishedAt?: Date
}

// ========== 联系我们 ==========
export type Contact = BaseEntity & {
  companyName: string
  address: string
  phone: string
  email: string
  workingHours?: string
  mapCoordinates?: string
  qrCodeUrl?: string
}

// ========== 留言 ==========
export type Message = BaseEntity & {
  name: string
  email: string
  phone?: string
  company?: string
  content: string
  isRead: boolean
  isReplied: boolean
}

// ========== 站点设置 ==========
export type SiteSetting = BaseEntity & {
  key: string
  value: string
  description?: string
}

// ========== 访问日志 ==========
export type VisitLog = BaseEntity & {
  ip: string
  path: string
  userAgent?: string
  referer?: string
  userId?: string
}

// ========== 操作日志 ==========
export type OperationLog = BaseEntity & {
  adminId: string
  action: string
  target: string
  targetId?: string
  detail?: string
  ip: string
}

// ========== 分页 ==========
export type PaginatedResult<T> = {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export type PaginationParams = {
  page?: number
  pageSize?: number
  search?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

// ========== API 响应 ==========
export type ApiResponse<T = unknown> = {
  success: boolean
  data?: T
  message?: string
  error?: string
}

// ========== JWT Payload ==========
export type JwtPayload = {
  id: string
  username: string
  role: Role
  permissions: Permission[]
}
