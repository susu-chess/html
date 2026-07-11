"use client"

import { useState, useCallback, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DataTable, type Column } from "@/components/admin/DataTable"
import { ConfirmDialog } from "@/components/admin/ConfirmDialog"
import { Eye, Trash2 } from "lucide-react"
import { getToken } from "@/hooks/use-auth"
import { toast } from "sonner"

type Message = { id: string; name: string; email: string; phone?: string; content: string; isRead: boolean; isReplied: boolean; createdAt: string }

export default function AdminMessagesPage() {
  const [data, setData] = useState<Message[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [viewing, setViewing] = useState<Message | null>(null)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const token = getToken()
      const res = await fetch(`/api/admin/messages?page=${page}&pageSize=15`, { headers: { Authorization: `Bearer ${token}` } })
      const json = await res.json()
      if (json.success) { setData(json.data.data); setTotal(json.data.total) }
    } catch { /* */ } finally { setLoading(false) }
  }, [page])

  useEffect(() => { fetchData() }, [fetchData])

  const viewMsg = async (msg: Message) => {
    setViewing(msg)
    if (!msg.isRead) {
      try {
        const token = getToken()
        await fetch(`/api/admin/messages/${msg.id}`, {
          method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ isRead: true }),
        })
        fetchData()
      } catch { /* */ }
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return
    try {
      const token = getToken()
      await fetch(`/api/admin/messages/${deleteId}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } })
      toast.success("已删除"); fetchData()
    } catch { toast.error("删除失败") } finally { setDeleteId(null) }
  }

  const columns: Column<Message>[] = [
    { key: "name", header: "姓名", cell: (m) => <span className="font-medium">{m.name}</span> },
    { key: "email", header: "邮箱" },
    { key: "phone", header: "电话", cell: (m) => m.phone || "-" },
    { key: "content", header: "内容", className: "max-w-xs truncate", cell: (m) => <span className="truncate block max-w-[200px]">{m.content}</span> },
    { key: "isRead", header: "状态", cell: (m) => <Badge variant={m.isRead ? "secondary" : "default"}>{m.isRead ? "已读" : "未读"}</Badge> },
    { key: "createdAt", header: "时间", cell: (m) => new Date(m.createdAt).toLocaleDateString("zh-CN") },
  ]

  return (
    <div>
      <div className="mb-6"><h1 className="text-2xl font-bold text-gray-900">留言管理</h1><p className="text-gray-500 mt-1">查看和管理用户留言</p></div>

      <div className="bg-white rounded-xl border p-6">
        <DataTable columns={columns} data={data} total={total} page={page} pageSize={15} loading={loading} getRowKey={(m) => m.id}
          onPageChange={setPage}
          actions={(m) => (
            <>
              <Button variant="ghost" size="icon" onClick={() => viewMsg(m)}><Eye className="w-4 h-4" /></Button>
              <Button variant="ghost" size="icon" onClick={() => setDeleteId(m.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
            </>
          )}
        />
      </div>

      {/* View Dialog */}
      {viewing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setViewing(null)}>
          <div className="bg-white rounded-xl p-6 max-w-lg w-full mx-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold mb-4">留言详情</h3>
            <div className="space-y-3 text-sm">
              <div className="flex gap-4"><span className="text-gray-500 w-16">姓名</span><span className="font-medium">{viewing.name}</span></div>
              <div className="flex gap-4"><span className="text-gray-500 w-16">邮箱</span><span>{viewing.email}</span></div>
              <div className="flex gap-4"><span className="text-gray-500 w-16">电话</span><span>{viewing.phone || "-"}</span></div>
              <div className="flex gap-4"><span className="text-gray-500 w-16">时间</span><span>{new Date(viewing.createdAt).toLocaleString("zh-CN")}</span></div>
              <div className="flex gap-4"><span className="text-gray-500 w-16">内容</span></div>
              <p className="bg-gray-50 rounded-lg p-4">{viewing.content}</p>
            </div>
            <div className="mt-4 text-right">
              <Button variant="outline" onClick={() => setViewing(null)}>关闭</Button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)} onConfirm={handleDelete} variant="destructive" />
    </div>
  )
}
