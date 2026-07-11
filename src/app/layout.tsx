import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Toaster } from "@/components/ui/sonner"
import { Providers } from "@/components/providers"
import "./globals.css"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: {
    default: "智能产品官网 - 智能擦窗机 | 除草机",
    template: "%s | 智能产品官网",
  },
  description:
    "智能产品官网，专注智能擦窗机和除草机研发与销售，为您提供高品质智能家居产品和专业服务。",
  keywords: [
    "智能擦窗机",
    "除草机",
    "智能家居",
    "清洁机器人",
    "智能产品",
  ],
  authors: [{ name: "智能产品官网" }],
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    locale: "zh_CN",
    siteName: "智能产品官网",
    title: "智能产品官网 - 智能擦窗机 | 除草机",
    description:
      "智能产品官网，专注智能擦窗机和除草机研发与销售，为您提供高品质智能家居产品和专业服务。",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="zh-CN"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <Providers>
          <TooltipProvider delay={300}>
            {children}
          </TooltipProvider>
        </Providers>
        <Toaster richColors position="top-center" />
      </body>
    </html>
  )
}
