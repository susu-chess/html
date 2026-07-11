"use client"

import dynamic from "next/dynamic"
import { useState, useMemo } from "react"
import { Skeleton } from "@/components/ui/skeleton"

// Dynamically import to avoid SSR issues with Quill
const ReactQuill = dynamic(
  () => import("react-quill-new").then((mod) => mod.default),
  {
    ssr: false,
    loading: () => <Skeleton className="h-64 w-full" />,
  }
)

type RichEditorProps = {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
}

// We use a separate component that renders only on client
function QuillEditor({ value, onChange, placeholder }: RichEditorProps) {
  const modules = useMemo(
    () => ({
      toolbar: {
        container: [
          [{ header: [1, 2, 3, false] }],
          ["bold", "italic", "underline", "strike"],
          [{ color: [] }, { background: [] }],
          [{ list: "ordered" }, { list: "bullet" }],
          [{ align: [] }],
          ["blockquote", "code-block"],
          ["link", "image"],
          ["clean"],
        ],
      },
    }),
    []
  )

  return (
    <div className="bg-white rounded-md border min-h-[300px]">
      <ReactQuill
        theme="snow"
        value={value}
        onChange={onChange}
        placeholder={placeholder || "请输入内容..."}
        modules={modules}
      />
    </div>
  )
}

export function RichEditor(props: RichEditorProps) {
  const [mounted, setMounted] = useState(false)

  // Use useEffect to detect client-side mount
  if (typeof window === "undefined") {
    return <Skeleton className="h-64 w-full" />
  }

  // Simple approach: just render on client
  return <QuillEditor {...props} />
}
