"use client"

import { useState, useCallback, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { DataTable, type Column } from "@/components/admin/DataTable"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { getToken } from "@/hooks/use-auth"

type OpLog = { id: string; admin: { username: string }; action: string; target: string; detail?: string; ip: string; createdAt: string }
type VisitLog = { id: string; ip: string; path: string; userAgent?: string; createdAt: string }

export default function LogsPage() {
  const [opData, setOpData] = useState<OpLog[]>([])
  const [opTotal, setOpTotal] = useState(0)
  const [opPage, setOpPage] = useState(1)
  const [opLoading, setOpLoading] = useState(true)

  const [vData, setVData] = useState<VisitLog[]>([])
  const [vTotal, setVTotal] = useState(0)
  const [vPage, setVPage] = useState(1)
  const [vLoading, setVLoading] = useState(true)

  const fetchOpLogs = useCallback(async () => {
    setOpLoading(true)
    try {
      const token = getToken()
      const res = await fetch(`/api/admin/logs/operations?page=${opPage}&pageSize=20`, { headers: { Authorization: `Bearer ${token}` } })
      const json = await res.json()
      if (json.success) { setOpData(json.data.data); setOpTotal(json.data.total) }
    } catch { /* */ } finally { setOpLoading(false) }
  }, [opPage])

  const fetchVisits = useCallback(async () => {
    setVLoading(true)
    try {
      const token = getToken()
      const res = await fetch(`/api/admin/logs/visits?page=${vPage}&pageSize=20`, { headers: { Authorization: `Bearer ${token}` } })
      const json = await res.json()
      if (json.success) { setVData(json.data.data); setVTotal(json.data.total) }
    } catch { /* */ } finally { setVLoading(false) }
  }, [vPage])

  useEffect(() => { fetchOpLogs() }, [fetchOpLogs])
  useEffect(() => { fetchVisits() }, [fetchVisits])

  const opColumns: Column<OpLog>[] = [
    { key: "admin", header: "操作人", cell: (o) => o.admin?.username || "-" },
    { key: "action", header: "动作", cell: (o) => <Badge variant="secondary">{o.action}</Badge> },
    { key: "target", header: "目标" },
    { key: "detail", header: "详情" },
    { key: "ip", header: "IP" },
    { key: "createdAt", header: "时间", cell: (o) => new Date(o.createdAt).toLocaleString("zh-CN") },
  ]

  const vColumns: Column<VisitLog>[] = [
    { key: "ip", header: "IP" },
    { key: "path", header: "路径", cell: (v) => <span className="font-medium">{v.path}</span> },
    { key: "userAgent", header: "浏览器", cell: (v) => <span className="text-xs">{v.userAgent?.slice(0, 40) || "-"}</span> },
    { key: "createdAt", header: "时间", cell: (v) => new Date(v.createdAt).toLocaleString("zh-CN") },
  ]

  return (
    <div>
      <div className="mb-6"><h1 className="text-2xl font-bold text-gray-900">系统日志</h1><p className="text-gray-500 mt-1">查看操作日志和访问统计</p></div>

      <Tabs defaultValue="operation">
        <TabsList><TabsTrigger value="operation">操作日志</TabsTrigger><TabsTrigger value="visit">访问日志</TabsTrigger></TabsList>

        <TabsContent value="operation" className="mt-6">
          <div className="bg-white rounded-xl border p-6">
            <DataTable columns={opColumns} data={opData} total={opTotal} page={opPage} pageSize={20} loading={opLoading} getRowKey={(o) => o.id} onPageChange={setOpPage} />
          </div>
        </TabsContent>

        <TabsContent value="visit" className="mt-6">
          <div className="bg-white rounded-xl border p-6">
            <DataTable columns={vColumns} data={vData} total={vTotal} page={vPage} pageSize={20} loading={vLoading} getRowKey={(v) => v.id} onPageChange={setVPage} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
