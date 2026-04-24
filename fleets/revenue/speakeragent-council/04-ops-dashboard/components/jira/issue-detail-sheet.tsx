"use client"

import { useState, useEffect, useCallback } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PriorityIcon } from "./priority-icon"
import { X, Save, Loader2, ExternalLink, Calendar, User, Tag } from "lucide-react"
import { toast } from "sonner"
import type { JiraIssue, JiraUser, JiraTransition } from "@/lib/jira"

interface IssueDetailSheetProps {
  issue: JiraIssue | null
  open: boolean
  onClose: () => void
  onUpdated: () => void
  projectKey?: string
}

const priorities = ["Highest", "High", "Medium", "Low"]

export function IssueDetailSheet({ issue, open, onClose, onUpdated, projectKey = "SPEAK" }: IssueDetailSheetProps) {
  const [summary, setSummary] = useState("")
  const [description, setDescription] = useState("")
  const [priority, setPriority] = useState("")
  const [assignee, setAssignee] = useState("")
  const [duedate, setDuedate] = useState("")
  const [saving, setSaving] = useState(false)
  const [transitioning, setTransitioning] = useState(false)
  const [users, setUsers] = useState<JiraUser[]>([])
  const [transitions, setTransitions] = useState<JiraTransition[]>([])

  const loadMeta = useCallback(() => {
    if (!issue) return
    fetch(`/api/jira?action=users&project=${projectKey}`)
      .then((r) => r.json())
      .then((data) => { if (data.users) setUsers(data.users) })
      .catch(() => {})

    fetch(`/api/jira?action=transitions&issueKey=${issue.key}`)
      .then((r) => r.json())
      .then((data) => { if (data.transitions) setTransitions(data.transitions) })
      .catch(() => {})
  }, [issue, projectKey])

  useEffect(() => {
    if (issue && open) {
      setSummary(issue.fields.summary)
      // Extract plain text from description (ADF format)
      const desc = issue.fields.description
      let plainText = ""
      if (desc && typeof desc === "object" && "content" in (desc as Record<string, unknown>)) {
        const adf = desc as { content: Array<{ content?: Array<{ text?: string }> }> }
        plainText = adf.content
          ?.map((block) => block.content?.map((inline) => inline.text || "").join("") || "")
          .join("\n") || ""
      } else if (typeof desc === "string") {
        plainText = desc
      }
      setDescription(plainText)
      setPriority(issue.fields.priority.name)
      setAssignee(issue.fields.assignee?.accountId || "")
      setDuedate(issue.fields.duedate || "")
      loadMeta()
    }
  }, [issue, open, loadMeta])

  const handleSave = async () => {
    if (!issue) return
    setSaving(true)
    try {
      const res = await fetch("/api/jira", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          issueKey: issue.key,
          summary: summary !== issue.fields.summary ? summary : undefined,
          description: description || undefined,
          priority: priority !== issue.fields.priority.name ? priority : undefined,
          assignee: assignee !== (issue.fields.assignee?.accountId || "") ? (assignee || null) : undefined,
          duedate: duedate !== (issue.fields.duedate || "") ? (duedate || null) : undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to update")
      toast.success(`${issue.key} updated`)
      onUpdated()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save")
    } finally {
      setSaving(false)
    }
  }

  const handleTransition = async (transitionId: string, transitionName: string) => {
    if (!issue) return
    setTransitioning(true)
    try {
      const res = await fetch("/api/jira", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ issueKey: issue.key, transition: transitionId }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to transition")
      toast.success(`${issue.key} moved to ${transitionName}`)
      onUpdated()
      onClose()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to transition")
    } finally {
      setTransitioning(false)
    }
  }

  if (!open || !issue) return null

  const statusColor = (() => {
    const cat = issue.fields.status.statusCategory.key
    if (cat === "done") return "bg-emerald-500/20 text-emerald-400"
    if (cat === "indeterminate") return "bg-blue-500/20 text-blue-400"
    return "bg-slate-500/20 text-slate-400"
  })()

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      {/* Sheet panel */}
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-lg border-l border-border bg-[#0f1117] shadow-2xl animate-slide-in-right overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b border-border bg-[#0f1117]/95 backdrop-blur">
          <div className="flex items-center gap-3">
            <span className="font-mono text-sm text-gold">{issue.key}</span>
            <span className={cn("text-[11px] font-medium px-2 py-0.5 rounded-md", statusColor)}>
              {issue.fields.status.name}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={`https://usingaitoscale.atlassian.net/browse/${issue.key}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Summary */}
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Summary</label>
            <Input
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="bg-secondary/50 border-border text-base font-medium"
            />
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="No description"
              rows={5}
              className="flex w-full rounded-md border border-border bg-secondary/50 px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-none"
            />
          </div>

          {/* Status transitions */}
          {transitions.length > 0 && (
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Move to</label>
              <div className="flex flex-wrap gap-2">
                {transitions.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => handleTransition(t.id, t.name)}
                    disabled={transitioning}
                    className="text-xs px-3 py-1.5 rounded-md border border-border bg-secondary/50 hover:bg-secondary hover:border-gold/50 text-foreground transition-colors disabled:opacity-50"
                  >
                    {transitioning ? <Loader2 className="h-3 w-3 animate-spin inline mr-1" /> : null}
                    {t.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Fields grid */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 flex items-center gap-1">
                <Tag className="h-3 w-3" /> Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="flex h-9 w-full rounded-md border border-border bg-secondary/50 px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                {priorities.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 flex items-center gap-1">
                <User className="h-3 w-3" /> Assignee
              </label>
              <select
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                className="flex h-9 w-full rounded-md border border-border bg-secondary/50 px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="">Unassigned</option>
                {users.map((u) => (
                  <option key={u.accountId} value={u.accountId}>{u.displayName}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 flex items-center gap-1">
                <Calendar className="h-3 w-3" /> Due Date
              </label>
              <Input
                type="date"
                value={duedate}
                onChange={(e) => setDuedate(e.target.value)}
                className="bg-secondary/50 border-border"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Type</label>
              <div className="flex h-9 items-center px-3 text-sm text-muted-foreground bg-secondary/30 rounded-md border border-border/50">
                {issue.fields.issuetype.name}
              </div>
            </div>
          </div>

          {/* Metadata */}
          <div className="space-y-2 text-xs text-muted-foreground border-t border-border pt-4">
            <div className="flex items-center justify-between">
              <span>Reporter</span>
              <span className="text-foreground">{issue.fields.assignee?.displayName || "—"}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Created</span>
              <span className="text-foreground">
                {new Date(issue.fields.created).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Updated</span>
              <span className="text-foreground">
                {new Date(issue.fields.updated).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Priority</span>
              <div className="flex items-center gap-1">
                <PriorityIcon priority={issue.fields.priority.name} />
                <span className="text-foreground">{issue.fields.priority.name}</span>
              </div>
            </div>
          </div>

          {/* Save button */}
          <div className="flex justify-end pt-2">
            <Button
              onClick={handleSave}
              disabled={saving}
              className="bg-gold text-background hover:bg-gold/90"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Changes
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}
