import { Card, CardContent } from "@/components/ui/card"
import { type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

type StatCardProps = {
  label: string
  value: string | number
  change?: string
  icon: LucideIcon
  color: string
  bg: string
}

export function StatCard({ label, value, change, icon: Icon, color, bg }: StatCardProps) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", bg)}>
            <Icon className={cn("w-5 h-5", color)} />
          </div>
          {change && <span className="text-xs font-medium text-green-600">{change}</span>}
        </div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-xs text-gray-500 mt-1">{label}</p>
      </CardContent>
    </Card>
  )
}
