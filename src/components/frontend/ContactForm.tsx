"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import { Send, CheckCircle } from "lucide-react"

export function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", company: "", content: "" })
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.content) {
      toast.error("请填写必填字段")
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch("/api/public/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      const json = await res.json()
      if (json.success) {
        setSubmitted(true)
        toast.success(json.message || "留言提交成功！")
      } else {
        toast.error(json.message || "提交失败")
      }
    } catch {
      toast.error("网络错误，请重试")
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="text-center py-12">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h3 className="text-xl font-semibold mb-2">留言已提交</h3>
        <p className="text-gray-500">感谢您的留言，我们会尽快与您联系！</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium mb-1 block">
            姓名 <span className="text-red-500">*</span>
          </label>
          <Input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="请输入您的姓名"
            required
          />
        </div>
        <div>
          <label className="text-sm font-medium mb-1 block">
            邮箱 <span className="text-red-500">*</span>
          </label>
          <Input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="请输入您的邮箱"
            required
          />
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium mb-1 block">电话</label>
          <Input
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="请输入您的电话"
          />
        </div>
        <div>
          <label className="text-sm font-medium mb-1 block">公司</label>
          <Input
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
            placeholder="请输入您的公司名称"
          />
        </div>
      </div>
      <div>
        <label className="text-sm font-medium mb-1 block">
          留言内容 <span className="text-red-500">*</span>
        </label>
        <Textarea
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
          placeholder="请输入您的留言内容..."
          rows={5}
          required
        />
      </div>
      <Button type="submit" className="w-full sm:w-auto" disabled={submitting}>
        <Send className="w-4 h-4 mr-2" />
        {submitting ? "提交中..." : "提交留言"}
      </Button>
    </form>
  )
}
