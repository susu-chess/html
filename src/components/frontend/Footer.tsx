import Link from "next/link"

const footerLinks = {
  products: {
    title: "产品中心",
    links: [
      { label: "智能擦窗机", href: "/products?type=WINDOW_CLEANER" },
      { label: "除草机", href: "/products?type=LAWN_MOWER" },
      { label: "产品推荐", href: "/products?isRecommended=true" },
      { label: "热门产品", href: "/products?sortBy=viewCount" },
    ],
  },
  service: {
    title: "服务支持",
    links: [
      { label: "下载中心", href: "/downloads" },
      { label: "使用手册", href: "/downloads?type=PDF" },
      { label: "常见问题", href: "/about" },
    ],
  },
  news: {
    title: "新闻资讯",
    links: [
      { label: "公司新闻", href: "/news" },
      { label: "产品动态", href: "/news" },
      { label: "行业资讯", href: "/news" },
    ],
  },
  about: {
    title: "关于我们",
    links: [
      { label: "公司介绍", href: "/about" },
      { label: "联系我们", href: "/contact" },
    ],
  },
}

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {Object.values(footerLinks).map((section) => (
            <div key={section.title}>
              <h3 className="text-white font-semibold mb-4">{section.title}</h3>
              <ul className="space-y-2">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm hover:text-white transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-gray-800 text-center text-sm">
          <p>
            © {new Date().getFullYear()} 智能产品官网 Smart Products. All rights
            reserved.
          </p>
          <p className="mt-1 text-gray-500">
            专注智能擦窗机与除草机研发与销售 | 备案号：待备案
          </p>
        </div>
      </div>
    </footer>
  )
}
