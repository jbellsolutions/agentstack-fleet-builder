"use client"

import { useState } from "react"
import { DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { PHASES } from "@/lib/constants"

interface AddTaskDialogProps {
  onClose: () => void
  onAdd: (task: { phase: string; title: string; dueDate: string }) => void
}

export function AddTaskDialog({ onClose, onAdd }: AddTaskDialogProps) {
  const [title, setTitle] = useState("")
  const [phase, setPhase] = useState(PHASES[0].id)
  const [dueDate, setDueDate] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    onAdd({ phase, title: title.trim(), dueDate })
    onClose()
  }

  return (
    <DialogContent onClose={onClose}>
      <DialogHeader>
        <DialogTitle>Add Task</DialogTitle>
      </DialogHeader>
      <form onSubmit={handleSubmit} className="space-y-4 mt-4">
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Task Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full h-9 rounded-md border border-border bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-gold"
            placeholder="Enter task title"
            autoFocus
          />
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Phase</label>
          <select
            value={phase}
            onChange={(e) => setPhase(e.target.value)}
            className="w-full h-9 rounded-md border border-border bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-gold"
          >
            {PHASES.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Due Date</label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full h-9 rounded-md border border-border bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-gold"
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground">
            Cancel
          </button>
          <button type="submit" disabled={!title.trim()} className="px-4 py-2 text-sm bg-gold text-background rounded-md hover:bg-gold/90 disabled:opacity-50">
            Add Task
          </button>
        </div>
      </form>
    </DialogContent>
  )
}
