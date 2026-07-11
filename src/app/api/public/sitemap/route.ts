export const dynamic = "force-dynamic"
import prisma from "@/lib/db"

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
const LOCALES = ["zh-CN", "en"]

export async function GET() {
  const urlEntries: string[] = []

  // Helper: build a URL entry with hreflang alternates
  function addEntry(path: string, lastmod?: Date, changefreq = "daily", priority = "0.8") {
    const alternates = LOCALES.map((l) =>
      `<xhtml:link rel="alternate" hreflang="${l === "zh-CN" ? "zh-Hans" : "en"}" href="${BASE_URL}/${l}${path}" />`
    ).join("\n      ")

    urlEntries.push(`  <url>
    <loc>${BASE_URL}${path}</loc>
    ${lastmod ? `<lastmod>${lastmod.toISOString().split("T")[0]}</lastmod>` : ""}
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
    ${alternates}
  </url>`)
  }

  // Static pages
  for (const locale of LOCALES) {
    addEntry(`/${locale}`, new Date(), "daily", "1.0")
    addEntry(`/${locale}/products`, new Date(), "daily", "0.9")
    addEntry(`/${locale}/news`, new Date(), "daily", "0.9")
    addEntry(`/${locale}/downloads`, new Date(), "weekly", "0.8")
    addEntry(`/${locale}/about`, new Date(), "monthly", "0.7")
    addEntry(`/${locale}/contact`, new Date(), "monthly", "0.7")
  }

  // Dynamic product pages
  try {
    const products = await prisma.product.findMany({
      where: { deletedAt: null, isActive: true },
      select: { slug: true, updatedAt: true },
    })
    for (const p of products) {
      for (const locale of LOCALES) {
        addEntry(`/${locale}/products/${p.slug}`, p.updatedAt, "weekly", "0.8")
      }
    }
  } catch { /* ignore db errors */ }

  // Dynamic news pages
  try {
    const news = await prisma.news.findMany({
      where: { deletedAt: null, status: "PUBLISHED" },
      select: { slug: true, updatedAt: true },
    })
    for (const n of news) {
      for (const locale of LOCALES) {
        addEntry(`/${locale}/news/${n.slug}`, n.updatedAt, "weekly", "0.7")
      }
    }
  } catch { /* ignore db errors */ }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlEntries.join("\n")}
</urlset>`

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  })
}
