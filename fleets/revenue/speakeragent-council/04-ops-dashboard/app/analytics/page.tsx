"use client"

import { StatCard } from "@/components/dashboard/stat-card"
import { TrendingUp, Eye, Users, MessageSquare, BarChart3 } from "lucide-react"

export default function AnalyticsPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
        <p className="text-sm text-muted-foreground mt-1">LinkedIn performance metrics — data populates once campaigns are live</p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Reactions" value={0} trend="No posts yet" icon={<TrendingUp className="h-4 w-4" />} />
        <StatCard label="Total Comments" value={0} trend="—" icon={<MessageSquare className="h-4 w-4" />} />
        <StatCard label="Total Impressions" value={0} trend="—" icon={<Eye className="h-4 w-4" />} />
        <StatCard label="Avg Engagement Rate" value="0%" trend="—" icon={<Users className="h-4 w-4" />} />
      </div>

      {/* Empty State */}
      <div className="rounded-lg border border-border bg-card p-12 text-center">
        <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-foreground mb-2">No Analytics Data Yet</h3>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          LinkedIn analytics will populate here once content campaigns are live and engagement data starts flowing.
          Charts for engagement trends, follower growth, and top-performing posts will appear automatically.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <span className="text-xs px-3 py-1 rounded-full border border-border text-muted-foreground">Engagement Chart</span>
          <span className="text-xs px-3 py-1 rounded-full border border-border text-muted-foreground">Follower Growth</span>
          <span className="text-xs px-3 py-1 rounded-full border border-border text-muted-foreground">Top Posts Table</span>
          <span className="text-xs px-3 py-1 rounded-full border border-border text-muted-foreground">Pillar Performance</span>
        </div>
      </div>
    </div>
  )
}
