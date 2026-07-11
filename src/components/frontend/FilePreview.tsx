"use client"

import { useTranslations } from "next-intl"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { cn, formatFileSize } from "@/lib/utils"
import { Download, ExternalLink, FileText, ImageIcon, Film, Archive, X } from "lucide-react"

type PreviewFile = {
  id?: string
  name: string
  description?: string
  fileUrl: string
  fileType: string
  fileSize: number
  downloadCount: number
  createdAt?: string
  product?: { id: string; name: string; slug: string }
  category?: { name: string; slug: string }
}

const typeIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  PDF: FileText,
  DOCX: FileText,
  ZIP: Archive,
  IMAGE: ImageIcon,
  VIDEO: Film,
}

export function FilePreviewModal({
  file,
  open,
  onClose,
}: {
  file: PreviewFile | null
  open: boolean
  onClose: () => void
}) {
  const t = useTranslations("downloads")
  if (!file) return null

  const Icon = typeIcons[file.fileType] || FileText
  const isImage = file.fileType === "IMAGE" ||
    file.fileUrl.match(/\.(jpg|jpeg|png|webp|gif|svg)/i)
  const isVideo = file.fileType === "VIDEO" ||
    file.fileUrl.match(/\.(mp4|webm|mov)/i)

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="font-semibold text-lg truncate">{file.name}</h3>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4">
              {isImage ? (
                <div className="aspect-video bg-gray-100 rounded-xl overflow-hidden mb-4">
                  <img src={file.fileUrl} alt={file.name} className="w-full h-full object-contain" />
                </div>
              ) : isVideo ? (
                <div className="aspect-video bg-black rounded-xl overflow-hidden mb-4">
                  <video controls className="w-full h-full">
                    <source src={file.fileUrl} />
                    {t("videoUnsupported")}
                  </video>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 bg-gray-50 rounded-xl mb-4">
                  <Icon className="w-16 h-16 text-gray-300 mb-4" />
                  <p className="text-gray-500">{t("unsupported")}</p>
                </div>
              )}

              <div className="flex items-center gap-3 text-sm text-gray-500 mb-4">
                <span>{file.fileType}</span>
                <span>·</span>
                <span>{formatFileSize(file.fileSize)}</span>
                <span>·</span>
                <span>{t("downloadTimes", { count: file.downloadCount })}</span>
              </div>

              <div className="flex gap-3">
                {isImage && (
                  <a href={file.fileUrl} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline">
                      <ExternalLink className="w-4 h-4 mr-2" />
                      {t("newWindow")}
                    </Button>
                  </a>
                )}
                <a href={file.fileUrl} download>
                  <Button>
                    <Download className="w-4 h-4 mr-2" />
                    {t("downloadFile")}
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
