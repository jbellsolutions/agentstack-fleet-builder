import { KanbanCard } from "./kanban-card"
import type { JiraIssue } from "@/lib/jira"

interface KanbanBoardProps {
  issues: JiraIssue[]
  onCardClick?: (issue: JiraIssue) => void
  onRefresh?: () => void
}

interface Column {
  key: string
  label: string
  headerColor: string
  match: (issue: JiraIssue) => boolean
}

const columns: Column[] = [
  {
    key: "todo",
    label: "To Do",
    headerColor: "bg-slate-500/20 text-slate-400",
    match: (issue) => {
      const cat = issue.fields.status.statusCategory.key
      const name = issue.fields.status.name.toLowerCase()
      return cat === "new" || name === "to do" || name === "backlog" || name === "open"
    },
  },
  {
    key: "inprogress",
    label: "In Progress",
    headerColor: "bg-blue-500/20 text-blue-400",
    match: (issue) => {
      const cat = issue.fields.status.statusCategory.key
      const name = issue.fields.status.name.toLowerCase()
      return (cat === "indeterminate" && name !== "in review" && name !== "review")
    },
  },
  {
    key: "inreview",
    label: "In Review",
    headerColor: "bg-amber-500/20 text-amber-400",
    match: (issue) => {
      const name = issue.fields.status.name.toLowerCase()
      return name === "in review" || name === "review" || name === "code review"
    },
  },
  {
    key: "done",
    label: "Done",
    headerColor: "bg-emerald-500/20 text-emerald-400",
    match: (issue) => issue.fields.status.statusCategory.key === "done",
  },
]

export function KanbanBoard({ issues, onCardClick, onRefresh }: KanbanBoardProps) {
  // Bucket issues into columns; unmatched go to "To Do"
  const buckets: Record<string, JiraIssue[]> = { todo: [], inprogress: [], inreview: [], done: [] }

  for (const issue of issues) {
    let placed = false
    for (const col of columns) {
      if (col.match(issue)) {
        buckets[col.key].push(issue)
        placed = true
        break
      }
    }
    if (!placed) buckets.todo.push(issue)
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
      {columns.map((col) => (
        <div key={col.key} className="space-y-3">
          {/* Column header */}
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-md ${col.headerColor}`}
            >
              {col.label}
            </span>
            <span className="text-xs text-muted-foreground font-medium">
              {buckets[col.key].length}
            </span>
          </div>

          {/* Cards */}
          <div className="space-y-2 min-h-[120px]">
            {buckets[col.key].map((issue) => (
              <KanbanCard
                key={issue.key}
                issue={issue}
                onClick={() => onCardClick?.(issue)}
                onTransitioned={onRefresh}
              />
            ))}
            {buckets[col.key].length === 0 && (
              <div className="rounded-lg border border-dashed border-border/50 p-6 flex items-center justify-center">
                <span className="text-xs text-muted-foreground/50">No issues</span>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
