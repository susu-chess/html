"use client"

import Link from "next/link"
import { useState } from "react"
import { Menu, Search, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

const navItems = [
  { label: "首页", href: "/" },
  { label: "智能擦窗机", href: "/products?type=WINDOW_CLEANER" },
  { label: "除草机", href: "/products?type=LAWN_MOWER" },
  { label: "下载中心", href: "/downloads" },
  { label: "新闻资讯", href: "/news" },
  { label: "关于我们", href: "/about" },
  { label: "联系我们", href: "/contact" },
]

export default function Header() {
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      window.location.href = `/search?q=${encodeURIComponent(searchQuery.trim())}`
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      {/* Top bar */}
      <div className="hidden lg:block bg-gray-50 border-b">
        <div className="max-w-7xl mx-auto px-4 h-9 flex items-center justify-between text-sm text-gray-500">
          <span>欢迎来到智能产品官网 - 智能擦窗机 | 除草机</span>
          <div className="flex items-center gap-4">
            <Link href="/admin/login" className="hover:text-blue-600 transition-colors">
              后台登录
            </Link>
          </div>
        </div>
      </div>

      {/* Main header */}
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
            S
          </div>
          <div className="hidden sm:block">
            <div className="text-lg font-bold text-gray-900 leading-tight">智能产品官网</div>
            <div className="text-xs text-gray-500 leading-tight">Smart Products</div>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <NavigationMenu className="hidden lg:flex">
          <NavigationMenuList>
            {navItems.map((item) =>
              item.label === "智能擦窗机" || item.label === "除草机" ? (
                <NavigationMenuItem key={item.href}>
                  <NavigationMenuTrigger className="h-10 text-sm font-medium">
                    {item.label}
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <ul className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2">
                      <li className="row-span-3">
                        <Link
                          href={item.href}
                          className="flex h-full w-full select-none flex-col justify-end rounded-md bg-gradient-to-b from-blue-50 to-blue-100 p-6 no-underline outline-none transition-colors hover:bg-blue-50 focus:shadow-md"
                        >
                          <div className="mb-2 text-lg font-medium">{item.label}</div>
                          <p className="text-sm leading-tight text-muted-foreground">
                            {item.label === "智能擦窗机"
                              ? "全自动智能清洁，让窗户始终明亮如新"
                              : "高效除草，轻松打理您的花园草坪"}
                          </p>
                        </Link>
                      </li>
                      <li>
                        <Link
                          href={item.href}
                          className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground"
                        >
                          <div className="text-sm font-medium leading-none">全部产品</div>
                          <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
                            浏览所有{item.label}系列产品
                          </p>
                        </Link>
                      </li>
                      <li>
                        <Link
                          href={`${item.href}&sortBy=viewCount`}
                          className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground"
                        >
                          <div className="text-sm font-medium leading-none">热门产品</div>
                          <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
                            查看最受欢迎的产品
                          </p>
                        </Link>
                      </li>
                    </ul>
                  </NavigationMenuContent>
                </NavigationMenuItem>
              ) : (
                <NavigationMenuItem key={item.href}>
                  <NavigationMenuLink
                    href={item.href}
                    className={cn(
                      "inline-flex items-center justify-center px-4 py-2 text-sm font-medium transition-colors hover:text-blue-600"
                    )}
                  >
                    {item.label}
                  </NavigationMenuLink>
                </NavigationMenuItem>
              )
            )}
          </NavigationMenuList>
        </NavigationMenu>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSearchOpen(!searchOpen)}
            aria-label="搜索"
          >
            <Search className="w-5 h-5" />
          </Button>

          {/* Mobile menu */}
          <Sheet>
            <SheetTrigger className="lg:hidden p-2 rounded-md hover:bg-gray-100 transition-colors">
              <Menu className="w-5 h-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-[280px]">
              <nav className="flex flex-col gap-2 mt-8">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center h-10 px-3 rounded-md text-sm font-medium hover:bg-gray-100 transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
                <hr className="my-2" />
                <Link
                  href="/admin/login"
                  className="flex items-center h-10 px-3 rounded-md text-sm font-medium hover:bg-gray-100 transition-colors"
                >
                  后台登录
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Search bar */}
      {searchOpen && (
        <div className="border-t bg-white">
          <div className="max-w-7xl mx-auto px-4 py-3">
            <form onSubmit={handleSearch} className="flex gap-2">
              <Input
                type="search"
                placeholder="搜索产品、新闻、下载..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1"
                autoFocus
              />
              <Button type="submit">搜索</Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => {
                  setSearchOpen(false)
                  setSearchQuery("")
                }}
              >
                <X className="w-4 h-4" />
              </Button>
            </form>
          </div>
        </div>
      )}
    </header>
  )
}
