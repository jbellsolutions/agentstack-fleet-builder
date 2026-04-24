"use client"

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface PostMetric {
  title: string
  date: string
  reactions: number
  comments: number
  shares: number
  impressions: number
  pillar: string
}

export function EngagementChart({ data }: { data: PostMetric[] }) {
  const chartData = data.map((d) => ({
    date: new Date(d.date + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    reactions: d.reactions,
    comments: d.comments,
    shares: d.shares,
  }))

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <h3 className="text-sm font-semibold text-foreground mb-4">Post Engagement</h3>
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2d3148" />
            <XAxis dataKey="date" tick={{ fill: "#9ca3b8", fontSize: 10 }} />
            <YAxis tick={{ fill: "#9ca3b8", fontSize: 10 }} />
            <Tooltip
              contentStyle={{ backgroundColor: "#1a1d27", border: "1px solid #2d3148", borderRadius: 8, fontSize: 12 }}
              labelStyle={{ color: "#f0f1f5" }}
            />
            <Line type="monotone" dataKey="reactions" stroke="#C9A84C" strokeWidth={2} dot={{ r: 3 }} />
            <Line type="monotone" dataKey="comments" stroke="#60a5fa" strokeWidth={2} dot={{ r: 3 }} />
            <Line type="monotone" dataKey="shares" stroke="#34d399" strokeWidth={2} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="flex gap-4 mt-3">
        <div className="flex items-center gap-1.5"><div className="w-3 h-0.5 bg-gold" /><span className="text-[10px] text-muted-foreground">Reactions</span></div>
        <div className="flex items-center gap-1.5"><div className="w-3 h-0.5 bg-info" /><span className="text-[10px] text-muted-foreground">Comments</span></div>
        <div className="flex items-center gap-1.5"><div className="w-3 h-0.5 bg-success" /><span className="text-[10px] text-muted-foreground">Shares</span></div>
      </div>
    </div>
  )
}
