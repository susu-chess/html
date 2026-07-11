"use client"

import { useState, useEffect } from "react"
import { useTranslations } from "next-intl"
import { motion } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Breadcrumb } from "@/components/frontend/Breadcrumb"
import { Star, Target, Eye, Heart, Users, Award, Globe, TrendingUp } from "lucide-react"

export default function AboutPage() {
  const t = useTranslations("about")

  const milestones = [
    { year: "2023", event: t("milestone2023") },
    { year: "2022", event: t("milestone2022") },
    { year: "2021", event: t("milestone2021") },
    { year: "2020", event: t("milestone2020") },
    { year: "2019", event: t("milestone2019") },
  ]

  const values = [
    { icon: Star, title: t("mission"), desc: t("missionDesc") },
    { icon: Target, title: t("vision"), desc: t("visionDesc") },
    { icon: Eye, title: t("values"), desc: t("valuesDesc") },
    { icon: Heart, title: t("philosophy"), desc: t("philosophyDesc") },
  ]

  const numbers = [
    { icon: Users, value: "10万+", label: t("users") },
    { icon: Globe, value: "20+", label: t("countries") },
    { icon: Award, value: "50+", label: t("patents") },
    { icon: TrendingUp, value: "300%", label: t("growth") },
  ]

  const [contact, setContact] = useState<any>(null)

  useEffect(() => {
    fetch("/api/public/contact")
      .then((r) => r.json())
      .then((j) => j.success && setContact(j.data))
      .catch(() => {})
  }, [])

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <Breadcrumb items={[{ label: t("title") }]} />

      {/* Hero */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">{t("title")}</h1>
        <p className="text-gray-500 max-w-2xl mx-auto leading-relaxed">
          {t("description")}
        </p>
      </motion.div>

      {/* Numbers */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
        {numbers.map((n, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
            className="text-center p-6 bg-white rounded-xl border">
            <n.icon className="w-8 h-8 text-blue-600 mx-auto mb-3" />
            <p className="text-3xl font-bold text-gray-900 mb-1">{n.value}</p>
            <p className="text-sm text-gray-500">{n.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Values */}
      <div className="grid md:grid-cols-4 gap-6 mb-16">
        {values.map((item, i) => (
          <motion.div key={item.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
            <Card className="text-center border-0 shadow-lg h-full">
              <CardContent className="pt-8 pb-6">
                <div className="w-14 h-14 mx-auto mb-4 bg-blue-50 rounded-xl flex items-center justify-center">
                  <item.icon className="w-7 h-7 text-blue-600" />
                </div>
                <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                <p className="text-gray-500 text-sm">{item.desc}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Timeline */}
      <div className="mb-16">
        <h2 className="text-2xl font-bold text-center mb-10">{t("developmentHistory")}</h2>
        <div className="space-y-6 max-w-3xl mx-auto">
          {milestones.map((item, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className="flex gap-6">
              <div className="w-16 shrink-0 text-right text-blue-600 font-bold text-lg">{item.year}</div>
              <div className="flex-1 pb-8 border-l-2 border-blue-200 pl-6 relative">
                <div className="w-3 h-3 bg-blue-600 rounded-full absolute -left-[7px] top-1.5" />
                <p className="text-gray-700">{item.event}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Contact Section */}
      <div className="bg-blue-600 text-white rounded-2xl p-8 md:p-12 text-center">
        <h2 className="text-2xl font-bold mb-4">{t("contactTitle")}</h2>
        <p className="text-blue-100 mb-6">{t("contactDesc")}</p>
        <div className="grid sm:grid-cols-3 gap-6 max-w-2xl mx-auto">
          {contact && (
            <>
              <div>
                <p className="font-semibold mb-1">{t("phone")}</p>
                <p className="text-blue-100">{contact.phone || "400-888-8888"}</p>
              </div>
              <div>
                <p className="font-semibold mb-1">{t("email")}</p>
                <p className="text-blue-100">{contact.email || "info@smartproducts.com"}</p>
              </div>
              <div>
                <p className="font-semibold mb-1">{t("address")}</p>
                <p className="text-blue-100">{contact.address || "Shenzhen, China"}</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
