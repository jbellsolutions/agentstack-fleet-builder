"use client"

import { useState } from "react"
import { CalendarView } from "@/components/content/calendar-view"
import { WeekView } from "@/components/content/week-view"
import { ContentModal } from "@/components/content/content-modal"
import contentData from "@/data/content-calendar.json"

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

export default function ContentPage() {
  const [view, setView] = useState<"month" | "week">("month")
  const [selectedItems, setSelectedItems] = useState<ContentItem[] | null>(null)

  const content = contentData as ContentItem[]

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Content Calendar</h1>
          <p className="text-sm text-muted-foreground mt-1">30-day LinkedIn content plan — 4 pillars, 5 posts/week</p>
        </div>
        <div className="flex gap-1 bg-secondary rounded-lg p-1">
          <button
            onClick={() => setView("month")}
            className={`px-3 py-1.5 text-xs rounded-md transition-colors ${
              view === "month" ? "bg-card text-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Month
          </button>
          <button
            onClick={() => setView("week")}
            className={`px-3 py-1.5 text-xs rounded-md transition-colors ${
              view === "week" ? "bg-card text-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Week
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Published", value: content.filter((c) => c.status === "published").length, color: "text-success" },
          { label: "Scheduled", value: content.filter((c) => c.status === "scheduled").length, color: "text-gold" },
          { label: "Drafts", value: content.filter((c) => c.status === "draft").length, color: "text-muted-foreground" },
          { label: "Ideas", value: content.filter((c) => c.status === "idea").length, color: "text-muted-foreground/60" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-lg border border-border bg-card p-3 text-center">
            <p className={`text-lg font-bold ${stat.color}`}>{stat.value}</p>
            <p className="text-xs text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>

      {view === "month" ? (
        <CalendarView content={content} onSelectDate={setSelectedItems} />
      ) : (
        <WeekView content={content} onSelectItem={setSelectedItems} />
      )}

      {selectedItems && (
        <ContentModal items={selectedItems} onClose={() => setSelectedItems(null)} />
      )}
    </div>
  )
}
