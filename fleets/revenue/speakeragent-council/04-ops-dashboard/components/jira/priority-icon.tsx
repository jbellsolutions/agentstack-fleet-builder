import { cn } from "@/lib/utils"
import {
  ChevronUp,
  ChevronsUp,
  Minus,
  ChevronDown,
} from "lucide-react"

interface PriorityIconProps {
  priority: string
  className?: string
}

const priorityConfig: Record<string, { icon: typeof ChevronUp; color: string; label: string }> = {
  Highest: { icon: ChevronsUp, color: "text-[#ef4444]", label: "Highest" },
  High: { icon: ChevronUp, color: "text-[#f97316]", label: "High" },
  Medium: { icon: Minus, color: "text-[#eab308]", label: "Medium" },
  Low: { icon: ChevronDown, color: "text-[#3b82f6]", label: "Low" },
  Lowest: { icon: ChevronDown, color: "text-[#6b7280]", label: "Lowest" },
}

export function PriorityIcon({ priority, className }: PriorityIconProps) {
  const config = priorityConfig[priority] || priorityConfig.Medium
  const Icon = config.icon
  return (
    <span title={config.label} className={cn("inline-flex items-center", className)}>
      <Icon className={cn("h-3.5 w-3.5", config.color)} />
    </span>
  )
}
