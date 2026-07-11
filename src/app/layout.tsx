import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Providers } from "@/components/providers"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Toaster } from "@/components/ui/sonner"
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
    default: "Smart Products - Window Cleaners | Lawn Mowers",
    template: "%s | Smart Products",
  },
  description:
    "Smart home products — intelligent window cleaners and lawn mowers for modern living.",
  keywords: [
    "window cleaner",
    "lawn mower",
    "smart home",
    "cleaning robot",
    "smart products",
  ],
  authors: [{ name: "Smart Products" }],
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    locale: "zh_CN",
    siteName: "Smart Products",
    title: "Smart Products - Window Cleaners | Lawn Mowers",
    description:
      "Smart home products — intelligent window cleaners and lawn mowers for modern living.",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return children
}
