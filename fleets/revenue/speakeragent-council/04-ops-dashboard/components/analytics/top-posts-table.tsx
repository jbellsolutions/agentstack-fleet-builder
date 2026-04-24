"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { PILLAR_LABELS } from "@/lib/constants"
import { ArrowUpDown } from "lucide-react"

interface PostMetric {
  title: string
  date: string
  reactions: number
  comments: number
  shares: number
  impressions: number
  pillar: string
}

const pillarDot: Record<string, string> = {
  origin: "bg-info",
  ai: "bg-gold",
  speaking: "bg-success",
  commentary: "bg-purple-400",
  all: "bg-gold",
}

export function TopPostsTable({ data }: { data: PostMetric[] }) {
  const [sortKey, setSortKey] = useState<keyof PostMetric>("reactions")
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc")

  const sorted = [...data].sort((a, b) => {
    const aVal = a[sortKey]
    const bVal = b[sortKey]
    if (typeof aVal === "number" && typeof bVal === "number") {
      return sortDir === "desc" ? bVal - aVal : aVal - bVal
    }
    return 0
  })

  const toggleSort = (key: keyof PostMetric) => {
    if (sortKey === key) {
      setSortDir(sortDir === "desc" ? "asc" : "desc")
    } else {
      setSortKey(key)
      setSortDir("desc")
    }
  }

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="p-4 border-b border-border">
        <h3 className="text-sm font-semibold text-foreground">Top Posts</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left p-3 text-muted-foreground font-medium">Post</th>
              <th className="text-left p-3 text-muted-foreground font-medium">Pillar</th>
              {(["reactions", "comments", "shares", "impressions"] as const).map((key) => (
                <th key={key} className="p-3 text-right">
                  <button onClick={() => toggleSort(key)} className="inline-flex items-center gap-1 text-muted-foreground font-medium hover:text-foreground">
                    {key.charAt(0).toUpperCase() + key.slice(1)}
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((post, i) => (
              <tr key={i} className="border-b border-border/50 hover:bg-secondary/30">
                <td className="p-3 text-foreground max-w-[200px] truncate">{post.title}</td>
                <td className="p-3">
                  <div className="flex items-center gap-1.5">
                    <div className={cn("w-2 h-2 rounded-full", pillarDot[post.pillar])} />
                    <span className="text-muted-foreground">{PILLAR_LABELS[post.pillar] || post.pillar}</span>
                  </div>
                </td>
                <td className="p-3 text-right text-foreground font-medium">{post.reactions}</td>
                <td className="p-3 text-right text-foreground">{post.comments}</td>
                <td className="p-3 text-right text-foreground">{post.shares}</td>
                <td className="p-3 text-right text-muted-foreground">{post.impressions.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
