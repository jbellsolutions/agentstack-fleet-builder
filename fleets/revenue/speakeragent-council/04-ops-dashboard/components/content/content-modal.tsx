"use client"

import { DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { PILLAR_LABELS } from "@/lib/constants"

interface ContentItem {
  date: string
  title: string
  pillar: string
  format: string
  status: string
  hashtags?: string[]
  engagementGoal?: string
  cta?: string
  swipeDNA?: string
}

interface ContentModalProps {
  items: ContentItem[]
  onClose: () => void
}

const statusVariant: Record<string, "success" | "warning" | "secondary" | "outline"> = {
  published: "success",
  scheduled: "warning",
  draft: "secondary",
  idea: "outline",
}

export function ContentModal({ items, onClose }: ContentModalProps) {
  return (
    <DialogContent onClose={onClose} className="max-w-md">
      <DialogHeader>
        <DialogTitle>
          {new Date(items[0].date + "T12:00:00").toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
        </DialogTitle>
      </DialogHeader>
      <div className="space-y-4 mt-4">
        {items.map((item, i) => (
          <div key={i} className="rounded-lg border border-border bg-secondary/30 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground">{item.title}</h3>
              <Badge variant={statusVariant[item.status] || "secondary"}>
                {item.status}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-muted-foreground">Pillar:</span>
                <span className="ml-1 text-foreground">{PILLAR_LABELS[item.pillar] || item.pillar}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Format:</span>
                <span className="ml-1 text-foreground">{item.format}</span>
              </div>
            </div>

            {item.engagementGoal && (
              <div className="text-xs">
                <span className="text-muted-foreground">Goal:</span>
                <span className="ml-1 text-foreground">{item.engagementGoal}</span>
              </div>
            )}

            {item.cta && (
              <div className="text-xs">
                <span className="text-muted-foreground">CTA:</span>
                <span className="ml-1 text-foreground">{item.cta}</span>
              </div>
            )}

            {item.swipeDNA && (
              <div className="text-xs">
                <span className="text-muted-foreground">Style:</span>
                <span className="ml-1 text-foreground/70 italic">{item.swipeDNA}</span>
              </div>
            )}

            {item.hashtags && item.hashtags.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {item.hashtags.map((tag) => (
                  <span key={tag} className="text-[10px] text-gold bg-gold/10 px-1.5 py-0.5 rounded">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </DialogContent>
  )
}
