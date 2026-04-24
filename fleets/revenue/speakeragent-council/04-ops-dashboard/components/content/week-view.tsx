"use client"

import { cn } from "@/lib/utils"
import { PILLAR_LABELS } from "@/lib/constants"

interface ContentItem {
  date: string
  title: string
  pillar: string
  format: string
  status: string
}

const pillarBg: Record<string, string> = {
  origin: "bg-info/15 border-info/30",
  ai: "bg-gold/15 border-gold/30",
  speaking: "bg-success/15 border-success/30",
  commentary: "bg-purple-400/15 border-purple-400/30",
  all: "bg-gold/15 border-gold/30",
}

const statusBadge: Record<string, string> = {
  published: "bg-success/20 text-success",
  scheduled: "bg-gold/20 text-gold",
  draft: "bg-muted-foreground/20 text-muted-foreground",
  idea: "bg-muted-foreground/10 text-muted-foreground/60",
}

interface WeekViewProps {
  content: ContentItem[]
  onSelectItem: (items: ContentItem[]) => void
}

export function WeekView({ content, onSelectItem }: WeekViewProps) {
  // Show current week's content
  const weekContent = content.slice(0, 10) // Show first 10 items for week view

  return (
    <div className="space-y-3">
      {weekContent.map((item, i) => (
        <div
          key={i}
          onClick={() => onSelectItem([item])}
          className={cn(
            "rounded-lg border p-4 cursor-pointer hover:bg-secondary/30 transition-colors",
            pillarBg[item.pillar] || "bg-card border-border"
          )}
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-muted-foreground">
              {new Date(item.date + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
            </span>
            <span className={cn("text-[10px] font-medium px-2 py-0.5 rounded-full", statusBadge[item.status] || "")}>
              {item.status}
            </span>
          </div>
          <h4 className="text-sm font-medium text-foreground">{item.title}</h4>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-[10px] text-muted-foreground">{PILLAR_LABELS[item.pillar] || item.pillar}</span>
            <span className="text-[10px] text-muted-foreground/50">|</span>
            <span className="text-[10px] text-muted-foreground">{item.format}</span>
          </div>
        </div>
      ))}
    </div>
  )
}
