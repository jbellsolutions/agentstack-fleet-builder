"use client"

import { cn } from "@/lib/utils"
import { CheckCircle2, Circle, Clock } from "lucide-react"

interface TaskItemProps {
  id: string
  title: string
  status: string
  dueDate: string
  onToggle: (id: string, newStatus: string) => void
}

export function TaskItem({ id, title, status, dueDate, onToggle }: TaskItemProps) {
  const nextStatus = status === "done" ? "todo" : status === "in-progress" ? "done" : "in-progress"

  const statusIcon = {
    done: <CheckCircle2 className="h-4 w-4 text-success shrink-0" />,
    "in-progress": <Clock className="h-4 w-4 text-gold shrink-0" />,
    todo: <Circle className="h-4 w-4 text-muted-foreground shrink-0" />,
  }

  const statusBadge = {
    done: "bg-success/20 text-success",
    "in-progress": "bg-gold/20 text-gold",
    todo: "bg-secondary text-muted-foreground",
  }

  return (
    <div className="flex items-center gap-3 py-2.5 px-1 group">
      <button onClick={() => onToggle(id, nextStatus)} className="cursor-pointer">
        {statusIcon[status as keyof typeof statusIcon] || statusIcon.todo}
      </button>
      <span className={cn("text-sm flex-1", status === "done" && "line-through text-muted-foreground")}>
        {title}
      </span>
      <span className={cn("text-[10px] font-medium px-2 py-0.5 rounded-full shrink-0", statusBadge[status as keyof typeof statusBadge] || statusBadge.todo)}>
        {status}
      </span>
      {dueDate && (
        <span className="text-[10px] text-muted-foreground shrink-0 hidden sm:inline">
          {new Date(dueDate + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })}
        </span>
      )}
    </div>
  )
}
