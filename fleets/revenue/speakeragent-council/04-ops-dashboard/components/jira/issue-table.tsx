"use client"

import { useState, useMemo } from "react"
import { PriorityIcon } from "./priority-icon"
import { cn } from "@/lib/utils"
import { ArrowUpDown, Pencil, Trash2, Loader2, ChevronDown } from "lucide-react"
import { toast } from "sonner"
import type { JiraIssue, JiraTransition } from "@/lib/jira"

interface IssueTableProps {
  issues: JiraIssue[]
  onRowClick?: (issue: JiraIssue) => void
  onRefresh?: () => void
}

type SortField = "key" | "summary" | "status" | "priority" | "assignee" | "duedate" | "created"
type SortDir = "asc" | "desc"

const priorityOrder: Record<string, number> = {
  Highest: 0,
  High: 1,
  Medium: 2,
  Low: 3,
  Lowest: 4,
}

function isOverdue(issue: JiraIssue): boolean {
  if (issue.fields.status.statusCategory.key === "done") return false
  if (!issue.fields.duedate) return false
  return new Date(issue.fields.duedate) < new Date()
}

function isFresh(created: string): boolean {
  return Date.now() - new Date(created).getTime() < 48 * 60 * 60 * 1000
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "—"
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

const statusOptions = ["All", "To Do", "In Progress", "In Review", "Done"]

function StatusBadge({ status }: { status: string }) {
  const s = status.toLowerCase()
  let color = "bg-slate-500/20 text-slate-400"
  if (s === "in progress") color = "bg-blue-500/20 text-blue-400"
  else if (s === "in review" || s === "review") color = "bg-amber-500/20 text-amber-400"
  else if (s === "done") color = "bg-emerald-500/20 text-emerald-400"
  else if (s === "to do" || s === "open" || s === "backlog") color = "bg-slate-500/20 text-slate-400"

  return (
    <span className={`text-[11px] font-medium px-2 py-0.5 rounded-md ${color}`}>
      {status}
    </span>
  )
}

function TransitionDropdown({ issueKey, currentStatus, onTransitioned }: { issueKey: string; currentStatus: string; onTransitioned?: () => void }) {
  const [open, setOpen] = useState(false)
  const [transitions, setTransitions] = useState<JiraTransition[]>([])
  const [loading, setLoading] = useState(false)
  const [transitioning, setTransitioning] = useState(false)

  const handleOpen = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (open) { setOpen(false); return }
    setOpen(true)
    if (transitions.length === 0) {
      setLoading(true)
      try {
        const res = await fetch(`/api/jira?action=transitions&issueKey=${issueKey}`)
        const data = await res.json()
        setTransitions(data.transitions || [])
      } catch { /* empty */ } finally { setLoading(false) }
    }
  }

  const handleTransition = async (t: JiraTransition) => {
    setTransitioning(true)
    setOpen(false)
    try {
      const res = await fetch("/api/jira", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ issueKey, transition: t.id }),
      })
      if (!res.ok) throw new Error("Failed")
      toast.success(`${issueKey} → ${t.name}`)
      onTransitioned?.()
    } catch {
      toast.error("Transition failed")
    } finally {
      setTransitioning(false)
    }
  }

  return (
    <div className="relative inline-block">
      <button
        onClick={handleOpen}
        className="flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
      >
        {transitioning ? <Loader2 className="h-3 w-3 animate-spin" /> : null}
        {currentStatus}
        <ChevronDown className="h-3 w-3" />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 z-30 min-w-[150px] rounded-lg border border-border bg-[#1a1d27] shadow-xl py-1">
          {loading ? (
            <div className="px-3 py-2 flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="h-3 w-3 animate-spin" /> Loading...
            </div>
          ) : transitions.map((t) => (
            <button
              key={t.id}
              onClick={(e) => { e.stopPropagation(); handleTransition(t) }}
              className="w-full text-left px-3 py-1.5 text-xs text-foreground hover:bg-secondary/80 transition-colors"
            >
              {t.name}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function DeleteButton({ issueKey, onDeleted }: { issueKey: string; onDeleted?: () => void }) {
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!confirming) {
      setConfirming(true)
      setTimeout(() => setConfirming(false), 3000)
      return
    }
    setDeleting(true)
    try {
      const res = await fetch(`/api/jira?issueKey=${issueKey}`, { method: "DELETE" })
      if (!res.ok) throw new Error("Failed")
      toast.success(`${issueKey} deleted`)
      onDeleted?.()
    } catch {
      toast.error("Delete failed")
    } finally {
      setDeleting(false)
      setConfirming(false)
    }
  }

  return (
    <button
      onClick={handleDelete}
      className={cn(
        "p-1 rounded-md transition-colors",
        confirming
          ? "bg-[#ef4444]/20 text-[#ef4444] hover:bg-[#ef4444]/30"
          : "text-muted-foreground/50 hover:text-[#ef4444] hover:bg-[#ef4444]/10"
      )}
      title={confirming ? "Click again to confirm delete" : "Delete issue"}
    >
      {deleting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
    </button>
  )
}

export function IssueTable({ issues, onRowClick, onRefresh }: IssueTableProps) {
  const [sortField, setSortField] = useState<SortField>("created")
  const [sortDir, setSortDir] = useState<SortDir>("desc")
  const [statusFilter, setStatusFilter] = useState("All")

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"))
    } else {
      setSortField(field)
      setSortDir("asc")
    }
  }

  const filteredAndSorted = useMemo(() => {
    let filtered = issues
    if (statusFilter !== "All") {
      filtered = issues.filter((i) => i.fields.status.name === statusFilter)
    }

    return [...filtered].sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1
      switch (sortField) {
        case "key":
          return dir * a.key.localeCompare(b.key, undefined, { numeric: true })
        case "summary":
          return dir * a.fields.summary.localeCompare(b.fields.summary)
        case "status":
          return dir * a.fields.status.name.localeCompare(b.fields.status.name)
        case "priority":
          return dir * ((priorityOrder[a.fields.priority.name] ?? 5) - (priorityOrder[b.fields.priority.name] ?? 5))
        case "assignee":
          return dir * (a.fields.assignee?.displayName || "zzz").localeCompare(b.fields.assignee?.displayName || "zzz")
        case "duedate":
          return dir * ((a.fields.duedate || "9999").localeCompare(b.fields.duedate || "9999"))
        case "created":
          return dir * a.fields.created.localeCompare(b.fields.created)
        default:
          return 0
      }
    })
  }, [issues, sortField, sortDir, statusFilter])

  const colHeader = (label: string, field: SortField) => (
    <button
      onClick={() => toggleSort(field)}
      className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
    >
      {label}
      <ArrowUpDown className={cn("h-3 w-3", sortField === field && "text-gold")} />
    </button>
  )

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      {/* Filter bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <h3 className="text-sm font-semibold text-foreground">Issue List</h3>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="text-xs bg-secondary border border-border rounded-md px-2 py-1 text-foreground focus:outline-none focus:ring-1 focus:ring-gold"
        >
          {statusOptions.map((s) => (
            <option key={s} value={s}>
              {s === "All" ? "All statuses" : s}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-secondary/30">
              <th className="text-left px-4 py-2.5">{colHeader("Key", "key")}</th>
              <th className="text-left px-4 py-2.5">{colHeader("Title", "summary")}</th>
              <th className="text-left px-4 py-2.5">{colHeader("Status", "status")}</th>
              <th className="text-left px-4 py-2.5">{colHeader("Priority", "priority")}</th>
              <th className="text-left px-4 py-2.5">{colHeader("Assignee", "assignee")}</th>
              <th className="text-left px-4 py-2.5">{colHeader("Due Date", "duedate")}</th>
              <th className="text-left px-4 py-2.5">
                <span className="text-xs font-medium text-muted-foreground">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredAndSorted.map((issue) => {
              const overdue = isOverdue(issue)
              const fresh = isFresh(issue.fields.created)
              return (
                <tr
                  key={issue.key}
                  onClick={() => onRowClick?.(issue)}
                  className="border-b border-border/50 hover:bg-secondary/20 transition-colors cursor-pointer"
                >
                  <td className="px-4 py-2.5">
                    <span className="font-mono text-xs text-gold">{issue.key}</span>
                  </td>
                  <td className="px-4 py-2.5 max-w-[280px]">
                    <div className="flex items-center gap-2">
                      <span className="text-foreground truncate">{issue.fields.summary}</span>
                      {fresh && (
                        <span className="text-[10px] font-semibold shrink-0 px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400">
                          Fresh
                        </span>
                      )}
                      {overdue && (
                        <span className="text-[10px] font-semibold shrink-0 px-1.5 py-0.5 rounded bg-[#ef4444]/20 text-[#ef4444]">
                          Overdue
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-2.5">
                    <TransitionDropdown
                      issueKey={issue.key}
                      currentStatus={issue.fields.status.name}
                      onTransitioned={onRefresh}
                    />
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <PriorityIcon priority={issue.fields.priority.name} />
                      <span className="text-xs text-muted-foreground">{issue.fields.priority.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-2.5">
                    {issue.fields.assignee ? (
                      <div className="flex items-center gap-1.5">
                        <div className="h-5 w-5 rounded-full bg-gold/20 flex items-center justify-center shrink-0">
                          <span className="text-[9px] font-semibold text-gold">
                            {getInitials(issue.fields.assignee.displayName)}
                          </span>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {issue.fields.assignee.displayName}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground/50">Unassigned</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5">
                    <span
                      className={cn(
                        "text-xs",
                        overdue ? "text-[#ef4444] font-medium" : "text-muted-foreground"
                      )}
                    >
                      {formatDate(issue.fields.duedate)}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={(e) => { e.stopPropagation(); onRowClick?.(issue) }}
                        className="p-1 rounded-md text-muted-foreground/50 hover:text-gold hover:bg-gold/10 transition-colors"
                        title="Edit issue"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <DeleteButton issueKey={issue.key} onDeleted={onRefresh} />
                    </div>
                  </td>
                </tr>
              )
            })}
            {filteredAndSorted.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-sm text-muted-foreground/50">
                  No issues match the current filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
