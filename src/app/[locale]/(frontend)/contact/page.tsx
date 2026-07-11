"use client"

import { useState, useEffect } from "react"
import { useTranslations } from "next-intl"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Breadcrumb } from "@/components/frontend/Breadcrumb"
import { ContactForm } from "@/components/frontend/ContactForm"
import { MapPin, Phone, Mail, Clock } from "lucide-react"

type ContactInfo = {
  companyName?: string; address?: string; phone?: string; email?: string
  workingHours?: string; mapCoordinates?: string; qrCodeUrl?: string
}

export default function ContactPage() {
  const t = useTranslations("contact")
  const tc = useTranslations("common")
  const [contact, setContact] = useState<ContactInfo | null>(null)

  useEffect(() => {
    fetch("/api/public/contact")
      .then((r) => r.json())
      .then((j) => j.success && setContact(j.data))
      .catch(() => {})
  }, [])

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <Breadcrumb items={[{ label: t("title") }]} />

      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">{t("title")}</h1>
        <p className="text-gray-500 max-w-2xl mx-auto">
          如果您有任何问题或建议，欢迎通过以下方式与我们取得联系
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Contact Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader><CardTitle>{t("sendMessage")}</CardTitle></CardHeader>
            <CardContent>
              <ContactForm />
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-lg">{t("contactInfo")}</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="font-medium">{t("phone")}</p>
                  <p className="text-sm text-gray-500">{contact?.phone || "400-888-8888"}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="font-medium">{t("email")}</p>
                  <p className="text-sm text-gray-500">{contact?.email || "info@smartproducts.com"}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="font-medium">{t("address")}</p>
                  <p className="text-sm text-gray-500">{contact?.address || "中国广东省深圳市"}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="font-medium">{t("workingHours")}</p>
                  <p className="text-sm text-gray-500">{contact?.workingHours || "周一至周五 9:00-18:00"}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {contact?.qrCodeUrl && (
            <Card>
              <CardHeader><CardTitle className="text-lg">{t("wechat")}</CardTitle></CardHeader>
              <CardContent>
                <img src={contact.qrCodeUrl} alt="QR Code" className="w-40 h-40 mx-auto object-contain" />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
