"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { getToken } from "./use-auth"
import { toast } from "sonner"

// ========== Types ==========
type PaginatedResult<T> = {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

type Product = {
  id: string
  name: string
  slug: string
  description: string
  type: string
  thumbnail: string
  model?: string
  brand?: string
  price?: number
  isHot: boolean
  isRecommended: boolean
  isActive: boolean
  viewCount: number
  createdAt: string
  category?: { name: string; slug: string }
}

// ========== Helpers ==========
function headers() {
  const token = getToken()
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
}

async function fetchJSON(url: string, options?: RequestInit) {
  const res = await fetch(url, options)
  const data = await res.json()
  if (!data.success) throw new Error(data.message || "请求失败")
  return data.data
}

// ========== Admin Products Queries ==========
export function useAdminProducts(params: Record<string, string | number | undefined> = {}) {
  const searchParams = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== "") searchParams.set(k, String(v))
  })

  return useQuery<PaginatedResult<Product>>({
    queryKey: ["admin-products", params],
    queryFn: () => fetchJSON(`/api/admin/products?${searchParams.toString()}`, { headers: headers() }),
  })
}

export function useAdminProduct(id: string) {
  return useQuery<Product>({
    queryKey: ["admin-product", id],
    queryFn: () => fetchJSON(`/api/admin/products/${id}`, { headers: headers() }),
    enabled: !!id,
  })
}

export function useCreateProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: any) =>
      fetchJSON("/api/admin/products", { method: "POST", headers: headers(), body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-products"] })
      toast.success("产品创建成功")
    },
    onError: (e: Error) => toast.error(e.message),
  })
}

export function useUpdateProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      fetchJSON(`/api/admin/products/${id}`, { method: "PUT", headers: headers(), body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-products"] })
      toast.success("产品更新成功")
    },
    onError: (e: Error) => toast.error(e.message),
  })
}

export function useDeleteProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      fetchJSON(`/api/admin/products/${id}`, { method: "DELETE", headers: headers() }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-products"] })
      toast.success("产品已删除")
    },
    onError: (e: Error) => toast.error(e.message),
  })
}

// ========== Public Products Queries ==========
export function usePublicProducts(params: Record<string, string | number | undefined> = {}) {
  const searchParams = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== "") searchParams.set(k, String(v))
  })

  return useQuery<PaginatedResult<Product>>({
    queryKey: ["public-products", params],
    queryFn: () => fetchJSON(`/api/public/products?${searchParams.toString()}`),
  })
}

export function usePublicProduct(slug: string) {
  return useQuery<Product>({
    queryKey: ["public-product", slug],
    queryFn: () => fetchJSON(`/api/public/products/${slug}`),
    enabled: !!slug,
  })
}
