import type { JiraSprint, JiraIssue } from "@/lib/jira"
import { CalendarDays, Target, CheckCircle2, Clock, AlertCircle, ListTodo } from "lucide-react"

interface SprintHeaderProps {
  sprint: JiraSprint
  issues: JiraIssue[]
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return "—"
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function getSprintProgress(sprint: JiraSprint): number {
  if (!sprint.startDate || !sprint.endDate) return 0
  const start = new Date(sprint.startDate).getTime()
  const end = new Date(sprint.endDate).getTime()
  const now = Date.now()
  if (now <= start) return 0
  if (now >= end) return 100
  return Math.round(((now - start) / (end - start)) * 100)
}

export function SprintHeader({ sprint, issues }: SprintHeaderProps) {
  const total = issues.length
  const done = issues.filter((i) => i.fields.status.statusCategory.key === "done").length
  const inProgress = issues.filter((i) => {
    const cat = i.fields.status.statusCategory.key
    return cat === "indeterminate"
  }).length
  const todo = total - done - inProgress
  const overdue = issues.filter((i) => {
    if (i.fields.status.statusCategory.key === "done") return false
    if (!i.fields.duedate) return false
    return new Date(i.fields.duedate) < new Date()
  }).length

  const completionPct = total > 0 ? Math.round((done / total) * 100) : 0
  const timeProgress = getSprintProgress(sprint)

  const stats = [
    { label: "Total", value: total, icon: ListTodo, color: "text-foreground" },
    { label: "Done", value: done, icon: CheckCircle2, color: "text-emerald-400" },
    { label: "In Progress", value: inProgress, icon: Clock, color: "text-blue-400" },
    { label: "To Do", value: todo, icon: Target, color: "text-slate-400" },
    { label: "Overdue", value: overdue, icon: AlertCircle, color: "text-[#ef4444]" },
  ]

  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-4">
      {/* Sprint name + dates */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-foreground">{sprint.name}</h2>
          {sprint.goal && (
            <p className="text-sm text-muted-foreground mt-0.5">{sprint.goal}</p>
          )}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <CalendarDays className="h-3.5 w-3.5" />
          {formatDate(sprint.startDate)} — {formatDate(sprint.endDate)}
        </div>
      </div>

      {/* Progress bars */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Completion</span>
          <span className="font-medium text-gold">{completionPct}%</span>
        </div>
        <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
          <div
            className="h-full bg-gold rounded-full transition-all"
            style={{ width: `${completionPct}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Time elapsed</span>
          <span className="font-medium text-muted-foreground">{timeProgress}%</span>
        </div>
        <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
          <div
            className="h-full bg-muted-foreground/30 rounded-full transition-all"
            style={{ width: `${timeProgress}%` }}
          />
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {stats.map((s) => (
          <div
            key={s.label}
            className="flex items-center gap-2 rounded-lg bg-secondary/50 px-3 py-2"
          >
            <s.icon className={`h-4 w-4 ${s.color} shrink-0`} />
            <div>
              <p className={`text-lg font-bold leading-none ${s.color}`}>{s.value}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">{s.label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
