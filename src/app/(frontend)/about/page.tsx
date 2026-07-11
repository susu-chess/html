"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Breadcrumb } from "@/components/frontend/Breadcrumb"
import { Star, Target, Eye, Heart, Users, Award, Globe, TrendingUp } from "lucide-react"

const milestones = [
  { year: "2023", event: "发布新一代AI智能擦窗机，智能化程度大幅提升，获得市场广泛好评" },
  { year: "2022", event: "除草机产品线正式投产，进入园艺智能设备市场，拓展产品矩阵" },
  { year: "2021", event: "获得国家高新技术企业认定，研发实力获得权威认可" },
  { year: "2020", event: "首款智能擦窗机上市，迅速占领市场份额，赢得用户口碑" },
  { year: "2019", event: "公司正式成立，组建核心研发团队，开始智能清洁产品的研发" },
]

const values = [
  { icon: Star, title: "使命", desc: "用科技让生活更简单" },
  { icon: Target, title: "愿景", desc: "成为全球领先的智能家居品牌" },
  { icon: Eye, title: "价值观", desc: "创新、品质、诚信、共赢" },
  { icon: Heart, title: "理念", desc: "以用户为中心，持续创新" },
]

const numbers = [
  { icon: Users, value: "10万+", label: "服务用户" },
  { icon: Globe, value: "20+", label: "出口国家" },
  { icon: Award, value: "50+", label: "技术专利" },
  { icon: TrendingUp, value: "300%", label: "年增长率" },
]

export default function AboutPage() {
  const [contact, setContact] = useState<any>(null)

  useEffect(() => {
    fetch("/api/public/contact")
      .then((r) => r.json())
      .then((j) => j.success && setContact(j.data))
      .catch(() => {})
  }, [])

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <Breadcrumb items={[{ label: "关于我们" }]} />

      {/* Hero */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">关于我们</h1>
        <p className="text-gray-500 max-w-2xl mx-auto leading-relaxed">
          我们是一家专注于智能家居产品研发与销售的高科技企业，致力于为全球用户提供智能、便捷的家居清洁解决方案。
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
        <h2 className="text-2xl font-bold text-center mb-10">发展历程</h2>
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
        <h2 className="text-2xl font-bold mb-4">联系我们</h2>
        <p className="text-blue-100 mb-6">欢迎随时联系我们，我们将竭诚为您服务</p>
        <div className="grid sm:grid-cols-3 gap-6 max-w-2xl mx-auto">
          {contact && (
            <>
              <div>
                <p className="font-semibold mb-1">电话</p>
                <p className="text-blue-100">{contact.phone || "400-888-8888"}</p>
              </div>
              <div>
                <p className="font-semibold mb-1">邮箱</p>
                <p className="text-blue-100">{contact.email || "info@smartproducts.com"}</p>
              </div>
              <div>
                <p className="font-semibold mb-1">地址</p>
                <p className="text-blue-100">{contact.address || "中国·深圳"}</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
