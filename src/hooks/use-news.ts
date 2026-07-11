"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { getToken } from "./use-auth"
import { toast } from "sonner"

type PaginatedResult<T> = { data: T[]; total: number; page: number; pageSize: number; totalPages: number }
type NewsItem = { id: string; title: string; slug: string; summary?: string; status: string; isTop: boolean; viewCount: number; publishedAt?: string }

function headers() {
  const token = getToken()
  return { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }
}

async function fetchJSON(url: string, options?: RequestInit) {
  const res = await fetch(url, options)
  const data = await res.json()
  if (!data.success) throw new Error(data.message || "请求失败")
  return data.data
}

// ========== Admin ==========
export function useAdminNews(params: Record<string, string | number | undefined> = {}) {
  const sp = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => { if (v !== undefined && v !== "") sp.set(k, String(v)) })
  return useQuery<PaginatedResult<NewsItem>>({
    queryKey: ["admin-news", params],
    queryFn: () => fetchJSON(`/api/admin/news?${sp.toString()}`, { headers: headers() }),
  })
}

export function useCreateNews() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: any) => fetchJSON("/api/admin/news", { method: "POST", headers: headers(), body: JSON.stringify(data) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-news"] }); toast.success("创建成功") },
    onError: (e: Error) => toast.error(e.message),
  })
}

export function useUpdateNews() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => fetchJSON(`/api/admin/news/${id}`, { method: "PUT", headers: headers(), body: JSON.stringify(data) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-news"] }); toast.success("更新成功") },
    onError: (e: Error) => toast.error(e.message),
  })
}

export function useDeleteNews() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => fetchJSON(`/api/admin/news/${id}`, { method: "DELETE", headers: headers() }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-news"] }); toast.success("已删除") },
    onError: (e: Error) => toast.error(e.message),
  })
}

// ========== Public ==========
export function usePublicNews(params: Record<string, string | number | undefined> = {}) {
  const sp = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => { if (v !== undefined && v !== "") sp.set(k, String(v)) })
  return useQuery<PaginatedResult<NewsItem>>({
    queryKey: ["public-news", params],
    queryFn: () => fetchJSON(`/api/public/news?${sp.toString()}`),
  })
}
