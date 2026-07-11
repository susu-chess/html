"use client"

import { useState, useCallback, useRef, useEffect } from "react"
import { getToken } from "./use-auth"
import { toast } from "sonner"

export type UploadResult = {
  id: string
  filename: string
  originalName: string
  mimeType: string
  fileSize: number
  fileUrl: string
  filePath: string
}

export type QueueItem = {
  id: string
  file: File
  status: "queued" | "uploading" | "done" | "error"
  progress: number
  result?: UploadResult
  error?: string
}

let _queueId = 0
function nextId() {
  return `q${++_queueId}_${Date.now()}`
}

/**
 * Upload via XMLHttpRequest for real progress tracking
 */
function uploadWithProgress(
  file: File,
  dir: string,
  token: string | null,
  onProgress: (pct: number) => void
): Promise<UploadResult> {
  return new Promise((resolve, reject) => {
    const formData = new FormData()
    formData.append("file", file)
    formData.append("dir", dir)

    const xhr = new XMLHttpRequest()

    xhr.upload.addEventListener("progress", (e) => {
      if (e.lengthComputable) {
        onProgress(Math.round((e.loaded / e.total) * 100))
      }
    })

    xhr.addEventListener("load", () => {
      try {
        const json = JSON.parse(xhr.responseText)
        if (json.success && json.data) {
          resolve(json.data as UploadResult)
        } else {
          reject(new Error(json.message || "上传失败"))
        }
      } catch {
        reject(new Error("解析响应失败"))
      }
    })

    xhr.addEventListener("error", () => reject(new Error("网络错误")))
    xhr.addEventListener("abort", () => reject(new Error("上传已取消")))
    xhr.addEventListener("timeout", () => reject(new Error("上传超时")))

    xhr.timeout = 300_000 // 5 minutes
    xhr.open("POST", "/api/admin/upload")
    if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`)
    xhr.send(formData)
  })
}

/**
 * Primary upload hook – real progress via XHR, queue management, batch control.
 */
export function useUpload() {
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [queue, setQueue] = useState<QueueItem[]>([])
  const queueRef = useRef(queue)
  queueRef.current = queue

  // Single file upload
  const upload = useCallback(
    async (file: File, dir = "general"): Promise<UploadResult | null> => {
      setUploading(true)
      setProgress(0)

      const token = getToken()

      try {
        const result = await uploadWithProgress(file, dir, token, (pct) => {
          setProgress(pct)
        })
        setProgress(100)
        return result
      } catch (err: any) {
        toast.error(err.message || "上传失败")
        return null
      } finally {
        setUploading(false)
      }
    },
    []
  )

  // Batch upload with queue tracking
  const uploadMultiple = useCallback(
    async (
      files: File[],
      dir = "general"
    ): Promise<(UploadResult | null)[]> => {
      const items: QueueItem[] = files.map((file) => ({
        id: nextId(),
        file,
        status: "queued" as const,
        progress: 0,
      }))

      setQueue((prev) => [...prev, ...items])
      setUploading(true)

      const token = getToken()
      const results: (UploadResult | null)[] = []

      // Upload in parallel, max 3 at a time
      const concurrency = 3
      const chunks: File[][] = []
      for (let i = 0; i < files.length; i += concurrency) {
        chunks.push(files.slice(i, i + concurrency))
      }

      for (const chunk of chunks) {
        const promises = chunk.map(async (file, ci) => {
          const globalIndex = files.indexOf(file)
          if (globalIndex === -1) return null

          const item = items[globalIndex]
          setQueue((prev) =>
            prev.map((q) =>
              q.id === item.id ? { ...q, status: "uploading" as const } : q
            )
          )

          try {
            const result = await uploadWithProgress(file, dir, token, (pct) => {
              setQueue((prev) =>
                prev.map((q) => (q.id === item.id ? { ...q, progress: pct } : q))
              )
            })

            const idx = results.length
            results[globalIndex] = result

            setQueue((prev) =>
              prev.map((q) =>
                q.id === item.id
                  ? { ...q, status: "done" as const, progress: 100, result }
                  : q
              )
            )

            return result
          } catch (err: any) {
            results[globalIndex] = null
            setQueue((prev) =>
              prev.map((q) =>
                q.id === item.id
                  ? { ...q, status: "error" as const, error: err.message }
                  : q
              )
            )
            return null
          }
        })

        await Promise.all(promises)
      }

      setUploading(false)

      // Clear queue after 3 seconds
      setTimeout(() => {
        setQueue((prev) => prev.filter((q) => q.status === "uploading"))
      }, 3000)

      return results
    },
    []
  )

  // Clear queue
  const clearQueue = useCallback(() => {
    setQueue([])
  }, [])

  // Retry a failed item
  const retryItem = useCallback(
    async (id: string) => {
      const item = queueRef.current.find((q) => q.id === id)
      if (!item || item.status === "uploading") return

      setQueue((prev) =>
        prev.map((q) =>
          q.id === id ? { ...q, status: "uploading", progress: 0 } : q
        )
      )

      try {
        const token = getToken()
        const result = await uploadWithProgress(item.file, "general", token, (pct) => {
          setQueue((prev) =>
            prev.map((q) => (q.id === id ? { ...q, progress: pct } : q))
          )
        })
        setQueue((prev) =>
          prev.map((q) =>
            q.id === id ? { ...q, status: "done", progress: 100, result } : q
          )
        )
      } catch (err: any) {
        setQueue((prev) =>
          prev.map((q) =>
            q.id === id ? { ...q, status: "error", error: err.message } : q
          )
        )
      }
    },
    []
  )

  return {
    upload,
    uploadMultiple,
    uploading,
    progress,
    queue,
    clearQueue,
    retryItem,
  }
}

/**
 * Lightweight hook for quick single uploads (no queue tracking)
 */
export function useUploadSimple() {
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)

  const upload = useCallback(
    async (file: File, dir = "general"): Promise<UploadResult | null> => {
      setUploading(true)
      setProgress(0)

      const token = getToken()
      try {
        const result = await uploadWithProgress(file, dir, token, (pct) => {
          setProgress(pct)
        })
        setProgress(100)
        return result
      } catch (err: any) {
        toast.error(err.message || "上传失败")
        return null
      } finally {
        setUploading(false)
      }
    },
    []
  )

  return { upload, uploading, progress }
}
