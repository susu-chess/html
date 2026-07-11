export const dynamic = "force-dynamic"
import prisma from "@/lib/db"

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"

  // Static routes
  const staticRoutes = ["", "/about", "/contact", "/downloads", "/news", "/products", "/search"]

  // Dynamic routes
  const [products, publishedNews] = await Promise.all([
    prisma.product.findMany({
      where: { deletedAt: null, isActive: true },
      select: { slug: true, updatedAt: true },
    }),
    prisma.news.findMany({
      where: { deletedAt: null, status: "PUBLISHED" },
      select: { slug: true, updatedAt: true },
    }),
  ])

  const urls = [
    ...staticRoutes.map(
      (route) => `  <url>
    <loc>${baseUrl}${route}</loc>
    <changefreq>weekly</changefreq>
    <priority>${route === "" ? "1.0" : "0.8"}</priority>
  </url>`
    ),
    ...products.map(
      (p) => `  <url>
    <loc>${baseUrl}/products/${p.slug}</loc>
    <lastmod>${p.updatedAt.toISOString().split("T")[0]}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`
    ),
    ...publishedNews.map(
      (n) => `  <url>
    <loc>${baseUrl}/news/${n.slug}</loc>
    <lastmod>${n.updatedAt.toISOString().split("T")[0]}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.6</priority>
  </url>`
    ),
  ]

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>`

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  })
}
