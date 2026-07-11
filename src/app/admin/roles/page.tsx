"use client"

import { useState, useCallback, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getToken } from "@/hooks/use-auth"
import { toast } from "sonner"
import { Save, Shield } from "lucide-react"

type Role = { id: string; name: string; label: string; description?: string; permissions: string[]; adminCount: number }

const allPermissions = [
  { group: "仪表盘", perms: [{ key: "dashboard:view", label: "查看仪表盘" }] },
  { group: "产品管理", perms: [
    { key: "products:view", label: "查看产品" }, { key: "products:create", label: "新增产品" },
    { key: "products:edit", label: "编辑产品" }, { key: "products:delete", label: "删除产品" },
  ]},
  { group: "新闻管理", perms: [
    { key: "news:view", label: "查看新闻" }, { key: "news:create", label: "新增新闻" },
    { key: "news:edit", label: "编辑新闻" }, { key: "news:delete", label: "删除新闻" },
  ]},
  { group: "Banner", perms: [
    { key: "banners:view", label: "查看Banner" }, { key: "banners:create", label: "新增Banner" },
    { key: "banners:edit", label: "编辑Banner" }, { key: "banners:delete", label: "删除Banner" },
  ]},
  { group: "联系我们", perms: [{ key: "contacts:view", label: "查看" }, { key: "contacts:edit", label: "编辑" }] },
  { group: "留言管理", perms: [{ key: "messages:view", label: "查看留言" }, { key: "messages:delete", label: "删除留言" }] },
  { group: "管理员", perms: [
    { key: "admins:view", label: "查看管理员" }, { key: "admins:create", label: "新增" },
    { key: "admins:edit", label: "编辑" }, { key: "admins:delete", label: "删除" },
  ]},
  { group: "角色权限", perms: [{ key: "roles:view", label: "查看" }, { key: "roles:edit", label: "编辑" }] },
  { group: "设置", perms: [{ key: "settings:view", label: "查看" }, { key: "settings:edit", label: "编辑" }] },
  { group: "日志", perms: [{ key: "logs:view", label: "查看日志" }] },
  { group: "下载", perms: [
    { key: "downloads:view", label: "查看" }, { key: "downloads:create", label: "上传" },
    { key: "downloads:edit", label: "编辑" }, { key: "downloads:delete", label: "删除" },
  ]},
]

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>([])
  const [selectedRole, setSelectedRole] = useState<Role | null>(null)
  const [selectedPerms, setSelectedPerms] = useState<string[]>([])
  const [saving, setSaving] = useState(false)

  const fetchRoles = useCallback(async () => {
    try {
      const token = getToken()
      const res = await fetch("/api/admin/roles", { headers: { Authorization: `Bearer ${token}` } })
      const json = await res.json()
      if (json.success) setRoles(json.data)
    } catch { /* */ }
  }, [])

  useEffect(() => { fetchRoles() }, [fetchRoles])

  useEffect(() => {
    if (selectedRole) setSelectedPerms(selectedRole.permissions || [])
  }, [selectedRole])

  const togglePerm = (key: string) => {
    setSelectedPerms((prev) => prev.includes(key) ? prev.filter((p) => p !== key) : [...prev, key])
  }

  const handleSave = async () => {
    if (!selectedRole) return
    setSaving(true)
    try {
      const token = getToken()
      const res = await fetch(`/api/admin/roles/${selectedRole.id}`, {
        method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ permissions: selectedPerms }),
      })
      if ((await res.json()).success) { toast.success("权限已更新"); fetchRoles() }
    } catch { toast.error("保存失败") } finally { setSaving(false) }
  }

  return (
    <div>
      <div className="mb-6"><h1 className="text-2xl font-bold text-gray-900">角色权限管理</h1><p className="text-gray-500 mt-1">管理角色和对应的权限</p></div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Role selection */}
        <Card>
          <CardHeader><CardTitle>角色列表</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {roles.map((role) => (
              <button key={role.id}
                className={`w-full text-left p-3 rounded-lg border transition-colors ${selectedRole?.id === role.id ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:bg-gray-50"}`}
                onClick={() => setSelectedRole(role)}
              >
                <div className="font-medium">{role.label}</div>
                <div className="text-xs text-gray-500 mt-1">{role.description} · {role.adminCount} 个用户</div>
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Permissions */}
        <div className="lg:col-span-2">
          {selectedRole ? (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>{selectedRole.label} — 权限设置</CardTitle>
                  <p className="text-sm text-gray-500 mt-1">配置此角色可访问的功能模块</p>
                </div>
                <Button onClick={handleSave} disabled={saving}><Save className="w-4 h-4 mr-2" />{saving ? "保存中" : "保存"}</Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {allPermissions.map((group) => (
                    <div key={group.group}>
                      <h4 className="text-sm font-semibold text-gray-700 mb-2">{group.group}</h4>
                      <div className="grid grid-cols-2 gap-2">
                        {group.perms.map((perm) => (
                          <label key={perm.key} className="flex items-center gap-2 text-sm cursor-pointer hover:bg-gray-50 p-2 rounded">
                            <Checkbox checked={selectedPerms.includes(perm.key)} onCheckedChange={() => togglePerm(perm.key)} />
                            {perm.label}
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="py-12 text-center text-gray-400">
                <Shield className="w-12 h-12 mx-auto mb-3" />
                <p>请从左侧选择一个角色来编辑权限</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
