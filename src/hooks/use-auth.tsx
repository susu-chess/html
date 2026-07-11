"use client"

import { createContext, useContext, useState, useCallback, useEffect } from "react"
import { useRouter } from "next/navigation"

type AdminUser = {
  id: string
  username: string
  email: string
  avatar?: string
  role: string
  permissions: string[]
}

type AuthContextType = {
  user: AdminUser | null
  loading: boolean
  login: (username: string, password: string) => Promise<boolean>
  logout: () => Promise<void>
  hasPermission: (permission: string) => boolean
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  login: async () => false,
  logout: async () => {},
  hasPermission: () => false,
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  // Check auth on mount
  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      const token = getToken()
      if (!token) {
        setLoading(false)
        return
      }
      const res = await fetch("/api/admin/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success && data.data) {
        setUser(data.data)
      }
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  const login = useCallback(async (username: string, password: string): Promise<boolean> => {
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      })
      const data = await res.json()
      if (data.success && data.data) {
        setUser(data.data.admin)
        // Store token in localStorage for API calls
        localStorage.setItem("admin_token", data.data.token)
        return true
      }
      return false
    } catch {
      return false
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" })
    } catch {
      // ignore
    }
    localStorage.removeItem("admin_token")
    setUser(null)
    router.push("/admin/login")
  }, [router])

  const hasPermission = useCallback(
    (permission: string): boolean => {
      if (!user) return false
      if (user.role === "SUPER_ADMIN") return true
      return user.permissions.includes(permission)
    },
    [user]
  )

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, hasPermission }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem("admin_token")
}
