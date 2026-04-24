import { cn } from "@/lib/utils"
import { GitBranch, AlertCircle } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

interface RepoCardProps {
  name: string
  description: string
  lastCommit: string | null
  openIssues: number
  status: "connected" | "error" | "not-connected"
  updatedAt: string | null
}

export function RepoCard({ name, description, lastCommit, openIssues, status, updatedAt }: RepoCardProps) {
  const statusColors = {
    connected: "bg-success",
    error: "bg-urgent",
    "not-connected": "bg-muted-foreground",
  }

  return (
    <div className="rounded-xl border border-border bg-card p-5 hover:border-border/80 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <GitBranch className="h-4 w-4 text-muted-foreground" />
          <h3 className="text-sm font-medium text-foreground">{name}</h3>
        </div>
        <div className={cn("w-2 h-2 rounded-full mt-1", statusColors[status])} />
      </div>
      <p className="text-xs text-muted-foreground mb-3">{description}</p>
      {status === "connected" ? (
        <div className="space-y-1">
          {lastCommit && (
            <p className="text-xs text-muted-foreground truncate">
              Latest: {lastCommit}
            </p>
          )}
          <div className="flex items-center justify-between">
            {updatedAt && (
              <span className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(updatedAt), { addSuffix: true })}
              </span>
            )}
            {openIssues > 0 && (
              <span className="flex items-center gap-1 text-xs text-warning">
                <AlertCircle className="h-3 w-3" />
                {openIssues} issues
              </span>
            )}
          </div>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground italic">
          {status === "not-connected" ? "No GitHub token configured" : "Connection error"}
        </p>
      )}
    </div>
  )
}
