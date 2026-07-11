"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, Newspaper, Download, MessageSquare, Eye, TrendingUp } from "lucide-react"
import { StatCard } from "@/components/admin/StatCard"
import { getToken } from "@/hooks/use-auth"

type DashboardStats = {
  products: number
  news: number
  downloads: number
  messages: number
  todayVisits: number
}

type RecentItem = {
  path: string
  ip: string
  time: string
}

type RecentMessage = {
  name: string
  content: string
  time: string
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [visits, setVisits] = useState<RecentItem[]>([])
  const [messages, setMessages] = useState<RecentMessage[]>([])

  useEffect(() => {
    fetchStats()
    fetchRecent()
  }, [])

  async function fetchStats() {
    try {
      const token = getToken()
      const [products, news, downloads, messagesRes, visitsRes] = await Promise.all([
        fetch("/api/admin/products?pageSize=1", { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
        fetch("/api/admin/news?pageSize=1", { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
        fetch("/api/admin/downloads", { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
        fetch("/api/admin/messages?pageSize=1", { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
        fetch("/api/admin/logs/visits?pageSize=5", { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
      ])
      setStats({
        products: products?.data?.total || 0,
        news: news?.data?.total || 0,
        downloads: downloads?.data?.length || 0,
        messages: messagesRes?.data?.total || 0,
        todayVisits: visitsRes?.data?.total || 0,
      })
      setVisits(
        (visitsRes?.data?.data || []).map((v: any) => ({
          path: v.path,
          ip: v.ip,
          time: timeAgo(v.createdAt),
        }))
      )
    } catch { /* ignore */ }
  }

  async function fetchRecent() {
    try {
      const token = getToken()
      const res = await fetch("/api/admin/messages?pageSize=5", {
        headers: { Authorization: `Bearer ${token}` },
      }).then(r => r.json())
      setMessages(
        (res?.data?.data || []).map((m: any) => ({
          name: m.name,
          content: m.content.slice(0, 60),
          time: timeAgo(m.createdAt),
        }))
      )
    } catch { /* ignore */ }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">仪表盘</h1>
        <p className="text-gray-500 mt-1">欢迎回来，这是您的网站数据概览</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-8">
        <StatCard label="产品总数" value={stats?.products ?? "-"} change="查看" icon={Package} color="text-blue-600" bg="bg-blue-50" />
        <StatCard label="新闻总数" value={stats?.news ?? "-"} change="查看" icon={Newspaper} color="text-green-600" bg="bg-green-50" />
        <StatCard label="下载文件" value={stats?.downloads ?? "-"} change="查看" icon={Download} color="text-purple-600" bg="bg-purple-50" />
        <StatCard label="留言总数" value={stats?.messages ?? "-"} change="查看" icon={MessageSquare} color="text-orange-600" bg="bg-orange-50" />
        <StatCard label="今日访问" value={stats?.todayVisits ?? "-"} change="详情" icon={Eye} color="text-teal-600" bg="bg-teal-50" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>最近访问</CardTitle></CardHeader>
          <CardContent>
            {visits.length === 0 ? (
              <p className="text-sm text-gray-400 py-4 text-center">暂无访问记录</p>
            ) : (
              <div className="space-y-3">
                {visits.map((v, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div>
                      <p className="text-sm font-medium">{v.path}</p>
                      <p className="text-xs text-gray-500">{v.ip}</p>
                    </div>
                    <span className="text-xs text-gray-400">{v.time}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>最新留言</CardTitle></CardHeader>
          <CardContent>
            {messages.length === 0 ? (
              <p className="text-sm text-gray-400 py-4 text-center">暂无留言</p>
            ) : (
              <div className="space-y-3">
                {messages.map((msg, i) => (
                  <div key={i} className="py-2 border-b last:border-0">
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium">{msg.name}</span>
                      <span className="text-xs text-gray-400">{msg.time}</span>
                    </div>
                    <p className="text-sm text-gray-500">{msg.content}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return "刚刚"
  if (mins < 60) return `${mins}分钟前`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}小时前`
  const days = Math.floor(hours / 24)
  return `${days}天前`
}
