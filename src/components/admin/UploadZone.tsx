"use client"

import { useState, useCallback, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { cn, formatFileSize, getFileExtension, isImage } from "@/lib/utils"
import { useUpload } from "@/hooks/use-upload"
import {
  Upload, X, FileText, ImageIcon, Film, Archive, RefreshCw,
  CheckCircle2, AlertCircle, Loader2, Zap, Music,
} from "lucide-react"
import { Button } from "@/components/ui/button"

// ============================================================
// File type helpers
// ============================================================

const typeIconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  image: ImageIcon, video: Film, pdf: FileText, docx: FileText,
  zip: Archive, audio: Music,
}

function getTypeCategory(mimeType: string, ext: string): string {
  if (mimeType.startsWith("image/") || isImage(ext)) return "image"
  if (mimeType.startsWith("video/")) return "video"
  if (ext === "pdf") return "pdf"
  if (ext === "docx" || ext === "doc") return "docx"
  if (ext === "zip" || ext === "rar" || ext === "7z") return "zip"
  if (mimeType.startsWith("audio/")) return "audio"
  return "file"
}

function FileTypeIcon({ file, className }: { file: { mimeType?: string; name: string }; className?: string }) {
  const ext = getFileExtension(file.name)
  const cat = file.mimeType ? getTypeCategory(file.mimeType, ext) : "file"
  const Icon = typeIconMap[cat] || FileText
  const colors: Record<string, string> = {
    image: "text-pink-500 bg-pink-50", video: "text-purple-500 bg-purple-50",
    pdf: "text-red-500 bg-red-50", docx: "text-blue-500 bg-blue-50",
    zip: "text-amber-500 bg-amber-50", audio: "text-green-500 bg-green-50",
    file: "text-gray-500 bg-gray-100",
  }
  return (
    <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center shrink-0", colors[cat] || colors.file)}>
      <Icon className={className || "w-5 h-5"} />
    </div>
  )
}

// ============================================================
// UploadZone – single file
// ============================================================

type UploadZoneProps = {
  accept?: string
  maxSize?: number
  dir?: string
  value?: string
  onChange?: (url: string) => void
  onUploaded?: (result: { id: string; fileUrl: string; filename: string; fileSize: number; mimeType: string }) => void
  preview?: boolean
  className?: string
  description?: string
  disabled?: boolean
}

export function UploadZone({
  accept = "image/*",
  maxSize = 10 * 1024 * 1024,
  dir = "general",
  value,
  onChange,
  onUploaded,
  preview = true,
  className,
  description,
  disabled = false,
}: UploadZoneProps) {
  const [dragOver, setDragOver] = useState(false)
  const [previewUrl, setPreviewUrl] = useState(value || "")
  const [fileName, setFileName] = useState("")
  const [fileObj, setFileObj] = useState<{ mimeType: string; name: string } | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const { upload, uploading, progress } = useUpload()

  const handleFile = useCallback(
    async (file: File) => {
      if (file.size > maxSize) {
        alert(`文件大小超过限制 (${formatFileSize(maxSize)})。最大允许 ${formatFileSize(maxSize)}。`)
        return
      }

      const ext = getFileExtension(file.name)
      const allowed = accept.split(",").map((s) => s.trim().replace(".", "").replace("image/", "").replace("*", ""))
      if (!accept.includes("*") && ext && !allowed.some((a) => ext === a || accept.includes(`${a}`) || (accept.startsWith("image/") && isImage(ext)))) {
        alert(`不支持的文件类型: .${ext}`)
        return
      }

      setFileName(file.name)
      setFileObj({ mimeType: file.type, name: file.name })

      // Local preview for images
      if (file.type.startsWith("image/") && preview) {
        setPreviewUrl(URL.createObjectURL(file))
      }

      const result = await upload(file, dir)
      if (result) {
        onChange?.(result.fileUrl)
        onUploaded?.(result)
      }
    },
    [maxSize, accept, dir, upload, onChange, onUploaded, preview]
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragOver(false)
      const file = e.dataTransfer.files[0]
      if (file) handleFile(file)
    },
    [handleFile]
  )

  const clearFile = () => {
    setPreviewUrl("")
    setFileName("")
    setFileObj(null)
    onChange?.("")
  }

  const acceptedLabels = accept === "image/*" ? "jpg, jpeg, png, webp, gif, svg" : accept.replace(/\./g, "").replace(/\*/g, "")

  return (
    <div className={className}>
      <div
        className={cn(
          "relative border-2 border-dashed rounded-xl p-6 text-center transition-all duration-200",
          dragOver && "border-blue-400 bg-blue-50 scale-[1.02] shadow-sm",
          !dragOver && "border-gray-300 hover:border-gray-400",
          disabled && "pointer-events-none opacity-50"
        )}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => !disabled && inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f) }}
          className="hidden"
          disabled={disabled}
        />

        <AnimatePresence mode="wait">
          {previewUrl && preview ? (
            <motion.div
              key="preview"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative"
            >
              {fileObj && (fileObj.mimeType.startsWith("image/") || previewUrl.startsWith("blob:")) ? (
                <img src={previewUrl} alt="Preview" className="max-h-56 mx-auto rounded-xl object-contain" />
              ) : (
                <div className="flex flex-col items-center justify-center gap-3 py-8">
                  <FileTypeIcon file={fileObj || { name: previewUrl.split("/").pop() || "" }} className="w-8 h-8" />
                  <span className="text-sm text-gray-600 font-medium">{fileName || previewUrl.split("/").pop()}</span>
                </div>
              )}
              <button
                type="button"
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center shadow hover:bg-red-600 transition-colors"
                onClick={(e) => { e.stopPropagation(); clearFile() }}
              >
                <X className="w-3 h-3" />
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-4"
            >
              <div className="w-14 h-14 mx-auto mb-3 bg-blue-50 rounded-2xl flex items-center justify-center">
                <Upload className="w-7 h-7 text-blue-500" />
              </div>
              <p className="text-sm font-medium text-gray-700">
                拖拽文件到此处，或<span className="text-blue-600 mx-1">点击上传</span>
              </p>
              <p className="text-xs text-gray-400 mt-2">
                {description || `支持 ${acceptedLabels}，最大 ${formatFileSize(maxSize)}`}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Progress overlay */}
        <AnimatePresence>
          {uploading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-white/90 flex flex-col items-center justify-center rounded-xl"
            >
              <div className="w-full max-w-[200px] mx-auto">
                <div className="w-full bg-gray-200 rounded-full h-2 mb-3 overflow-hidden">
                  <motion.div
                    className="bg-blue-600 h-full rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.2 }}
                  />
                </div>
                <p className="text-sm text-gray-600 flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  上传中 {progress}%
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Drag overlay indicator */}
      <AnimatePresence>
        {dragOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center"
          >
            <div className="w-40 h-40 bg-blue-600/10 backdrop-blur-sm border-4 border-blue-500 border-dashed rounded-3xl flex items-center justify-center">
              <Zap className="w-10 h-10 text-blue-500" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ============================================================
// UploadZoneMultiple – multiple files with queue
// ============================================================

type UploadZoneMultipleProps = {
  accept?: string
  maxSize?: number
  dir?: string
  maxFiles?: number
  value?: string[]
  onChange?: (urls: string[]) => void
  className?: string
  disabled?: boolean
}

export function UploadZoneMultiple({
  accept = "image/*",
  maxSize = 10 * 1024 * 1024,
  dir = "general",
  maxFiles = 10,
  value = [],
  onChange,
  className,
  disabled = false,
}: UploadZoneMultipleProps) {
  const [files, setFiles] = useState<{ url: string; name: string; mimeType?: string }[]>(
    value.map((u) => ({ url: u, name: u.split("/").pop() || "" }))
  )
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const { uploadMultiple, uploading, queue } = useUpload()

  const handleFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const remaining = maxFiles - files.length
      if (remaining <= 0) return

      const toUpload = Array.from(fileList)
        .filter((f) => {
          if (f.size > maxSize) {
            alert(`${f.name} 超过大小限制`)
            return false
          }
          return true
        })
        .slice(0, remaining)

      if (toUpload.length === 0) return

      const results = await uploadMultiple(toUpload, dir)
      const valid = results.filter(Boolean) as NonNullable<typeof results[0]>[]

      const newItems = valid.map((r) => ({ url: r.fileUrl, name: r.originalName, mimeType: r.mimeType }))
      const updated = [...files, ...newItems]
      setFiles(updated)
      onChange?.(updated.map((f) => f.url))
    },
    [files, maxFiles, maxSize, dir, uploadMultiple, onChange]
  )

  const removeFile = (index: number) => {
    const updated = files.filter((_, i) => i !== index)
    setFiles(updated)
    onChange?.(updated.map((f) => f.url))
  }

  // Sync external value
  const prevValueRef = useRef(value)
  if (value !== prevValueRef.current) {
    prevValueRef.current = value
    setFiles(value.map((u) => ({ url: u, name: u.split("/").pop() || "" })))
  }

  return (
    <div className={className}>
      {/* Drop zone */}
      <div
        className={cn(
          "border-2 border-dashed rounded-xl p-5 text-center transition-all duration-200",
          dragOver ? "border-blue-400 bg-blue-50" : "border-gray-300 hover:border-gray-400",
          disabled && "pointer-events-none opacity-50"
        )}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files) }}
        onClick={() => !disabled && inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
          className="hidden"
          disabled={disabled}
        />

        <div className="w-12 h-12 mx-auto mb-2 bg-blue-50 rounded-xl flex items-center justify-center">
          <Upload className="w-6 h-6 text-blue-500" />
        </div>
        <p className="text-sm font-medium text-gray-700">
          拖拽或点击上传文件
        </p>
        <p className="text-xs text-gray-400 mt-1">
          最多 {maxFiles} 个文件，每个最大 {formatFileSize(maxSize)}
        </p>
        {uploading && (
          <p className="text-xs text-blue-600 mt-2 flex items-center justify-center gap-1">
            <Loader2 className="w-3 h-3 animate-spin" />上传中...
          </p>
        )}
      </div>

      {/* Queue items */}
      <AnimatePresence>
        {queue.filter((q) => q.status === "uploading" || q.status === "error").length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3 space-y-2"
          >
            {queue
              .filter((q) => q.status === "uploading" || q.status === "error")
              .map((item) => (
                <div
                  key={item.id}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-lg border",
                    item.status === "error" ? "border-red-200 bg-red-50" : "border-gray-200 bg-gray-50"
                  )}
                >
                  <FileTypeIcon file={{ name: item.file.name, mimeType: item.file.type }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.file.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 bg-gray-200 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all",
                            item.status === "error" ? "bg-red-500" : "bg-blue-600"
                          )}
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                      <span className="text-xs text-gray-500 shrink-0">{item.progress}%</span>
                    </div>
                    {item.error && (
                      <div className="flex items-center gap-1 mt-1">
                        <AlertCircle className="w-3 h-3 text-red-500" />
                        <span className="text-xs text-red-500">{item.error}</span>
                      </div>
                    )}
                  </div>
                  {item.status === "uploading" && <Loader2 className="w-4 h-4 animate-spin text-blue-600 shrink-0" />}
                  {item.status === "error" && (
                    <button
                      className="text-red-500 hover:text-red-700 transition-colors"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Uploaded files gallery */}
      <AnimatePresence>
        {files.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3"
          >
            {files.map((file, i) => (
              <motion.div
                key={`${file.url}-${i}`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ delay: i * 0.05 }}
                className="relative group aspect-square rounded-xl overflow-hidden bg-gray-100 border border-gray-200"
              >
                {file.url.match(/\.(jpg|jpeg|png|webp|gif|svg)/i) || file.mimeType?.startsWith("image/") ? (
                  <img src={file.url} alt={file.name} className="w-full h-full object-cover" loading="lazy" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-1 p-2">
                    <FileTypeIcon file={{ name: file.name, mimeType: file.mimeType }} className="w-6 h-6" />
                    <span className="text-[10px] text-gray-500 text-center leading-tight line-clamp-2">{file.name}</span>
                  </div>
                )}

                {/* Hover actions */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all duration-200 flex items-center justify-center">
                  <button
                    type="button"
                    className="opacity-0 group-hover:opacity-100 bg-red-500/90 text-white rounded-full w-8 h-8 flex items-center justify-center shadow-lg transition-all hover:bg-red-600 hover:scale-110"
                    onClick={(e) => { e.stopPropagation(); removeFile(i) }}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Success badge */}
                <div className="absolute top-1.5 right-1.5">
                  <CheckCircle2 className="w-4 h-4 text-green-500 drop-shadow-sm" />
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ============================================================
// Re-export for convenience
// ============================================================
export { FileTypeIcon }
