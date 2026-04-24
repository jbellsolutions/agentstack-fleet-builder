"use client"

import { useState } from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { TaskItem } from "./task-item"

interface Task {
  id: string
  phase: string
  title: string
  status: string
  dueDate: string
}

interface Phase {
  id: string
  name: string
  description: string
  color: string
}

interface PhaseAccordionProps {
  phase: Phase
  tasks: Task[]
  onToggleTask: (id: string, newStatus: string) => void
}

export function PhaseAccordion({ phase, tasks, onToggleTask }: PhaseAccordionProps) {
  const [isOpen, setIsOpen] = useState(true)
  const doneCount = tasks.filter((t) => t.status === "done").length
  const total = tasks.length
  const progress = total > 0 ? Math.round((doneCount / total) * 100) : 0

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 hover:bg-secondary/30 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <div className="w-1 h-8 rounded-full" style={{ backgroundColor: phase.color }} />
          <div className="text-left">
            <h3 className="text-sm font-semibold text-foreground">{phase.name}</h3>
            <p className="text-xs text-muted-foreground">{phase.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground">{doneCount}/{total}</span>
          <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden hidden sm:block">
            <div className="h-full rounded-full transition-all" style={{ width: `${progress}%`, backgroundColor: phase.color }} />
          </div>
          <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform", isOpen && "rotate-180")} />
        </div>
      </button>
      {isOpen && (
        <div className="px-4 pb-4 border-t border-border pt-2">
          {tasks.map((task) => (
            <TaskItem key={task.id} {...task} onToggle={onToggleTask} />
          ))}
        </div>
      )}
    </div>
  )
}
