"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  LayoutDashboard,
  Package,
  Newspaper,
  Image as ImageIcon,
  Download,
  Upload,
  MessageSquare,
  Phone,
  Users,
  Shield,
  Settings,
  FileText,
  ChevronDown,
  LogOut,
  Menu,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import { useAuth } from "@/hooks/use-auth"

const sidebarItems = [
  {
    group: "主要",
    items: [{ label: "仪表盘", href: "/admin/dashboard", icon: LayoutDashboard }],
  },
  {
    group: "产品管理",
    items: [
      { label: "智能擦窗机", href: "/admin/products?type=WINDOW_CLEANER", icon: Package },
      { label: "除草机", href: "/admin/products?type=LAWN_MOWER", icon: Package },
    ],
  },
  {
    group: "内容管理",
    items: [
      { label: "新闻管理", href: "/admin/news", icon: Newspaper },
      { label: "Banner管理", href: "/admin/banners", icon: ImageIcon },
      { label: "下载管理", href: "/admin/downloads", icon: Download },
      { label: "上传管理", href: "/admin/uploads", icon: Upload },
    ],
  },
  {
    group: "用户管理",
    items: [
      { label: "留言管理", href: "/admin/messages", icon: MessageSquare },
      { label: "联系我们", href: "/admin/contacts", icon: Phone },
    ],
  },
  {
    group: "系统管理",
    items: [
      { label: "管理员", href: "/admin/admins", icon: Users },
      { label: "角色权限", href: "/admin/roles", icon: Shield },
      { label: "网站设置", href: "/admin/settings", icon: Settings },
      { label: "系统日志", href: "/admin/logs", icon: FileText },
    ],
  },
]

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Don't show admin sidebar on login page
  if (pathname === "/admin/login") {
    return <>{children}</>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed top-0 left-0 z-50 h-full w-64 bg-white border-r transform transition-transform duration-200 ease-in-out lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between h-16 px-4 border-b">
          <Link href="/admin/dashboard" className="text-lg font-bold">
            后台管理
          </Link>
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSidebarOpen(false)}>
            <X className="w-4 h-4" />
          </Button>
        </div>
        <nav className="p-4 space-y-6 overflow-y-auto h-[calc(100vh-4rem)]">
          {sidebarItems.map((group) => (
            <div key={group.group}>
              <h3 className="mb-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                {group.group}
              </h3>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const isActive = pathname.startsWith(item.href.split("?")[0])
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                        isActive
                          ? "bg-blue-50 text-blue-700"
                          : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                      )}
                    >
                      <item.icon className="w-4 h-4" />
                      {item.label}
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 h-16 bg-white border-b flex items-center justify-between px-4 lg:px-6">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSidebarOpen(true)}>
            <Menu className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-4 ml-auto">
            <Link href="/" target="_blank" className="text-sm text-gray-500 hover:text-blue-600">
              访问前台
            </Link>
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-gray-100 transition-colors">
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm">
                  {user?.username?.charAt(0)?.toUpperCase() || "A"}
                </div>
                <span className="hidden sm:inline text-sm font-medium">{user?.username || "管理员"}</span>
                <ChevronDown className="w-4 h-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem className="text-red-600" onClick={() => logout()}>
                  <LogOut className="w-4 h-4 mr-2" />
                  退出登录
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="p-4 lg:p-6">{children}</main>
      </div>
    </div>
  )
}
