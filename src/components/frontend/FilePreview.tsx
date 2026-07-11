"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  X, Download, FileText, ImageIcon, Film, Archive,
  ExternalLink, Eye,
} from "lucide-react"
import { formatFileSize } from "@/lib/utils"

type FileItem = {
  id: string
  name: string
  description?: string
  fileUrl: string
  fileType: string
  fileSize: number
  downloadCount: number
}

export function FilePreviewModal({
  file,
  open,
  onClose,
}: {
  file: FileItem | null
  open: boolean
  onClose: () => void
}) {
  if (!file) return null

  const isImage = file.fileType === "IMAGE" || file.fileUrl.match(/\.(jpg|jpeg|png|webp|gif|svg)$/i)
  const isVideo = file.fileType === "VIDEO" || file.fileUrl.match(/\.(mp4|webm|mov)$/i)
  const isPdf = file.fileType === "PDF" || file.fileUrl.endsWith(".pdf")

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="bg-white rounded-2xl max-w-3xl w-full max-h-[85vh] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b">
              <div className="flex items-center gap-3 min-w-0">
                <FileTypeIcon type={file.fileType} />
                <div className="min-w-0">
                  <h3 className="font-semibold text-gray-900 truncate">{file.name}</h3>
                  <p className="text-xs text-gray-500">
                    {file.fileType} · {formatFileSize(file.fileSize)} · 下载 {file.downloadCount} 次
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="overflow-y-auto" style={{ maxHeight: "calc(85vh - 130px)" }}>
              {isImage ? (
                <div className="flex items-center justify-center bg-gray-50 p-4">
                  <img
                    src={file.fileUrl}
                    alt={file.name}
                    className="max-h-[60vh] object-contain rounded-lg"
                  />
                </div>
              ) : isVideo ? (
                <div className="bg-black">
                  <video
                    src={file.fileUrl}
                    controls
                    className="w-full max-h-[60vh]"
                    poster=""
                  >
                    您的浏览器不支持视频播放
                  </video>
                </div>
              ) : isPdf ? (
                <div className="h-[60vh]">
                  <iframe
                    src={file.fileUrl}
                    className="w-full h-full"
                    title={file.name}
                  />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-gray-400 bg-gray-50">
                  <FileTypeIcon type={file.fileType} className="w-16 h-16 mb-4" />
                  <p className="text-lg font-medium text-gray-700">{file.name}</p>
                  <p className="text-sm mt-1">此文件类型不支持预览</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between p-4 border-t bg-gray-50">
              {file.description && (
                <p className="text-sm text-gray-500 truncate max-w-md">{file.description}</p>
              )}
              <div className="flex gap-2 ml-auto">
                {isImage && (
                  <a href={file.fileUrl} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="sm">
                      <ExternalLink className="w-4 h-4 mr-1" />新窗口打开
                    </Button>
                  </a>
                )}
                <a href={file.fileUrl} download>
                  <Button size="sm">
                    <Download className="w-4 h-4 mr-1.5" />下载文件
                  </Button>
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function FileTypeIcon({ type, className }: { type: string; className?: string }) {
  const config: Record<string, { icon: React.ComponentType<{ className?: string }>; color: string; bg: string }> = {
    PDF: { icon: FileText, color: "text-red-500", bg: "bg-red-50" },
    DOCX: { icon: FileText, color: "text-blue-500", bg: "bg-blue-50" },
    ZIP: { icon: Archive, color: "text-amber-500", bg: "bg-amber-50" },
    IMAGE: { icon: ImageIcon, color: "text-pink-500", bg: "bg-pink-50" },
    VIDEO: { icon: Film, color: "text-purple-500", bg: "bg-purple-50" },
  }
  const { icon: Icon, color, bg } = config[type] || config.PDF
  return (
    <div className={`${bg} rounded-xl flex items-center justify-center ${className || "w-12 h-12"}`}>
      <Icon className={`${color} ${className ? "w-6 h-6" : "w-6 h-6"}`} />
    </div>
  )
}
