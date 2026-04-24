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

const pillarDotColors: Record<string, string> = {
  origin: "bg-info",
  ai: "bg-gold",
  speaking: "bg-success",
  commentary: "bg-purple-400",
  all: "bg-gold",
}

const statusColors: Record<string, string> = {
  published: "border-success/30",
  scheduled: "border-gold/30",
  draft: "border-border",
  idea: "border-border/50",
}

interface CalendarViewProps {
  content: ContentItem[]
  onSelectDate: (items: ContentItem[]) => void
}

export function CalendarView({ content, onSelectDate }: CalendarViewProps) {
  // Build a month grid for April 2026
  const year = 2026
  const month = 3 // April (0-indexed)
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const contentByDate: Record<string, ContentItem[]> = {}
  content.forEach((item) => {
    if (!contentByDate[item.date]) contentByDate[item.date] = []
    contentByDate[item.date].push(item)
  })

  const days: (number | null)[] = []
  for (let i = 0; i < firstDay; i++) days.push(null)
  for (let d = 1; d <= daysInMonth; d++) days.push(d)

  const weeks: (number | null)[][] = []
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7))
  }
  while (weeks[weeks.length - 1]?.length < 7) {
    weeks[weeks.length - 1].push(null)
  }

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="p-4 border-b border-border">
        <h3 className="font-semibold text-foreground">April 2026</h3>
      </div>
      <div className="grid grid-cols-7">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d} className="p-2 text-center text-xs text-muted-foreground border-b border-border font-medium">
            {d}
          </div>
        ))}
        {weeks.flat().map((day, i) => {
          const dateStr = day ? `2026-04-${String(day).padStart(2, "0")}` : null
          const items = dateStr ? contentByDate[dateStr] || [] : []
          const hasContent = items.length > 0
          const topStatus = items[0]?.status || ""

          return (
            <div
              key={i}
              onClick={() => items.length > 0 && onSelectDate(items)}
              className={cn(
                "min-h-[72px] p-1.5 border-b border-r border-border text-xs",
                day ? "cursor-pointer hover:bg-secondary/50" : "bg-background/50",
                hasContent && statusColors[topStatus]
              )}
            >
              {day && (
                <>
                  <span className={cn("text-muted-foreground", hasContent && "text-foreground font-medium")}>
                    {day}
                  </span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {items.map((item, j) => (
                      <div
                        key={j}
                        className={cn("w-2 h-2 rounded-full", pillarDotColors[item.pillar] || "bg-muted-foreground")}
                        title={`${PILLAR_LABELS[item.pillar] || item.pillar}: ${item.title}`}
                      />
                    ))}
                  </div>
                  {items.length > 0 && (
                    <p className="text-[10px] text-muted-foreground mt-0.5 truncate hidden sm:block">
                      {items[0].title.slice(0, 20)}...
                    </p>
                  )}
                </>
              )}
            </div>
          )
        })}
      </div>

      {/* Legend */}
      <div className="p-3 border-t border-border flex flex-wrap gap-4">
        {Object.entries(PILLAR_LABELS).filter(([k]) => k !== "all").map(([key, label]) => (
          <div key={key} className="flex items-center gap-1.5">
            <div className={cn("w-2 h-2 rounded-full", pillarDotColors[key])} />
            <span className="text-[10px] text-muted-foreground">{label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
