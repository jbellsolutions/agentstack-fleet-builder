"use client"

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface DailyStat {
  date: string
  followers: number
  impressions: number
  profileViews: number
}

export function FollowerChart({ data }: { data: DailyStat[] }) {
  const chartData = data.map((d) => ({
    date: new Date(d.date + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    followers: d.followers,
  }))

  const gained = data.length > 1 ? data[data.length - 1].followers - data[0].followers : 0

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-foreground">Follower Growth</h3>
        <span className="text-xs text-success font-medium">+{gained} in 30 days</span>
      </div>
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="followerGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#C9A84C" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#C9A84C" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#2d3148" />
            <XAxis dataKey="date" tick={{ fill: "#9ca3b8", fontSize: 10 }} />
            <YAxis tick={{ fill: "#9ca3b8", fontSize: 10 }} domain={["dataMin - 20", "dataMax + 20"]} />
            <Tooltip
              contentStyle={{ backgroundColor: "#1a1d27", border: "1px solid #2d3148", borderRadius: 8, fontSize: 12 }}
              labelStyle={{ color: "#f0f1f5" }}
            />
            <Area type="monotone" dataKey="followers" stroke="#C9A84C" fill="url(#followerGradient)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
