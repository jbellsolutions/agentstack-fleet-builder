"use client"

import { useState, useEffect } from "react"
import { DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Loader2 } from "lucide-react"
import { toast } from "sonner"
import type { JiraUser } from "@/lib/jira"

interface CreateTicketDialogProps {
  open: boolean
  onClose: () => void
  onCreated: () => void
  projectKey?: string
}

const issueTypes = ["Task", "Bug", "Story", "Epic"]
const priorities = ["Highest", "High", "Medium", "Low"]

export function CreateTicketDialog({ open, onClose, onCreated, projectKey = "SPEAK" }: CreateTicketDialogProps) {
  const [summary, setSummary] = useState("")
  const [description, setDescription] = useState("")
  const [issueType, setIssueType] = useState("Task")
  const [priority, setPriority] = useState("Medium")
  const [assignee, setAssignee] = useState("")
  const [dueDate, setDueDate] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [users, setUsers] = useState<JiraUser[]>([])

  useEffect(() => {
    if (open) {
      fetch(`/api/jira?action=users&project=${projectKey}`)
        .then((r) => r.json())
        .then((data) => {
          if (data.users) setUsers(data.users)
        })
        .catch(() => {})
    }
  }, [open, projectKey])

  const handleSubmit = async () => {
    if (!summary.trim()) {
      toast.error("Summary is required")
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch("/api/jira", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectKey,
          summary: summary.trim(),
          description: description.trim() || undefined,
          issueType,
          priority,
          assignee: assignee || undefined,
          dueDate: dueDate || undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Failed to create ticket")
      }
      toast.success(`Created ${data.issue?.key || "ticket"} successfully`)
      setSummary("")
      setDescription("")
      setIssueType("Task")
      setPriority("Medium")
      setAssignee("")
      setDueDate("")
      onCreated()
      onClose()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create ticket")
    } finally {
      setSubmitting(false)
    }
  }

  if (!open) return null

  return (
    <DialogContent onClose={onClose} className="max-w-md">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <Plus className="h-5 w-5 text-gold" />
          Create Ticket
        </DialogTitle>
        <DialogDescription>Create a new Jira issue in {projectKey}</DialogDescription>
      </DialogHeader>

      <div className="mt-4 space-y-4">
        {/* Summary */}
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Summary *</label>
          <Input
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="What needs to be done?"
            className="bg-secondary/50 border-border"
          />
        </div>

        {/* Description */}
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add more detail..."
            rows={3}
            className="flex w-full rounded-md border border-border bg-secondary/50 px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-none"
          />
        </div>

        {/* Type + Priority row */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Issue Type</label>
            <select
              value={issueType}
              onChange={(e) => setIssueType(e.target.value)}
              className="flex h-9 w-full rounded-md border border-border bg-secondary/50 px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              {issueTypes.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Priority</label>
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
        </div>

        {/* Assignee + Due Date row */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Assignee</label>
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
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Due Date</label>
            <Input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="bg-secondary/50 border-border"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" size="sm" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={handleSubmit}
            disabled={submitting || !summary.trim()}
            className="bg-gold text-background hover:bg-gold/90"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Create
          </Button>
        </div>
      </div>
    </DialogContent>
  )
}
