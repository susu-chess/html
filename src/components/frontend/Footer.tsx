"use client"

import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"

export default function Footer() {
  const t = useTranslations("footer")

  const footerLinks = {
    products: {
      title: t("products"),
      links: [
        { label: t("windowCleaner"), href: "/products?type=WINDOW_CLEANER" },
        { label: t("lawnMower"), href: "/products?type=LAWN_MOWER" },
        { label: t("recommended"), href: "/products?isRecommended=true" },
        { label: t("hotProducts"), href: "/products?sortBy=viewCount" },
      ],
    },
    service: {
      title: t("service"),
      links: [
        { label: t("downloads"), href: "/downloads" },
        { label: t("manuals"), href: "/downloads?type=PDF" },
        { label: t("faq"), href: "/about" },
      ],
    },
    news: {
      title: t("newsInfo"),
      links: [
        { label: t("companyNews"), href: "/news" },
        { label: t("productNews"), href: "/news" },
        { label: t("industryNews"), href: "/news" },
      ],
    },
    about: {
      title: t("aboutUs"),
      links: [
        { label: t("companyIntro"), href: "/about" },
        { label: t("contactUs"), href: "/contact" },
      ],
    },
  }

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
          <p>{t("copyright", { year: new Date().getFullYear() })}</p>
          <p className="mt-1 text-gray-500">{t("bottomLine")}</p>
        </div>
      </div>
    </footer>
  )
}
