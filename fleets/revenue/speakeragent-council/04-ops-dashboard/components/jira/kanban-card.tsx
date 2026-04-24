"use client"

import { useState, useEffect, useRef } from "react"
import { PriorityIcon } from "./priority-icon"
import { cn } from "@/lib/utils"
import { Clock, ChevronDown, Loader2 } from "lucide-react"
import { toast } from "sonner"
import type { JiraIssue, JiraTransition } from "@/lib/jira"

interface KanbanCardProps {
  issue: JiraIssue
  onClick?: () => void
  onTransitioned?: () => void
}

function isOverdue(duedate: string | null): boolean {
  if (!duedate) return false
  return new Date(duedate) < new Date()
}

function isFresh(created: string): boolean {
  const diff = Date.now() - new Date(created).getTime()
  return diff < 48 * 60 * 60 * 1000
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return ""
  const d = new Date(dateStr)
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

export function KanbanCard({ issue, onClick, onTransitioned }: KanbanCardProps) {
  const { fields } = issue
  const overdue = fields.status.statusCategory.key !== "done" && isOverdue(fields.duedate)
  const fresh = isFresh(fields.created)
  const [showMenu, setShowMenu] = useState(false)
  const [transitions, setTransitions] = useState<JiraTransition[]>([])
  const [loadingTransitions, setLoadingTransitions] = useState(false)
  const [transitioning, setTransitioning] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false)
      }
    }
    if (showMenu) {
      document.addEventListener("mousedown", handleClickOutside)
      return () => document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [showMenu])

  const handleStatusClick = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (showMenu) {
      setShowMenu(false)
      return
    }
    setShowMenu(true)
    if (transitions.length === 0) {
      setLoadingTransitions(true)
      try {
        const res = await fetch(`/api/jira?action=transitions&issueKey=${issue.key}`)
        const data = await res.json()
        setTransitions(data.transitions || [])
      } catch {
        toast.error("Failed to load transitions")
      } finally {
        setLoadingTransitions(false)
      }
    }
  }

  const handleTransition = async (t: JiraTransition) => {
    setTransitioning(true)
    setShowMenu(false)
    try {
      const res = await fetch("/api/jira", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ issueKey: issue.key, transition: t.id }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || "Failed")
      }
      toast.success(`${issue.key} → ${t.name}`)
      onTransitioned?.()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Transition failed")
    } finally {
      setTransitioning(false)
    }
  }

  return (
    <div
      className={cn(
        "rounded-lg bg-[#1a1d27] border border-border/50 p-3 space-y-2.5 transition-colors hover:border-border cursor-pointer relative",
        overdue && "border-[#ef4444]/60 hover:border-[#ef4444]/80",
        transitioning && "opacity-60"
      )}
      onClick={onClick}
    >
      {/* Top row: key + badges */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-mono text-muted-foreground">{issue.key}</span>
        <div className="flex items-center gap-1.5">
          {fresh && (
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400">
              Fresh
            </span>
          )}
          {overdue && (
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#ef4444]/20 text-[#ef4444]">
              Overdue
            </span>
          )}
        </div>
      </div>

      {/* Title */}
      <p className="text-sm text-foreground leading-snug line-clamp-2">{fields.summary}</p>

      {/* Status dropdown trigger */}
      <div className="relative" ref={menuRef}>
        <button
          onClick={handleStatusClick}
          className="flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-md bg-secondary/60 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
        >
          {transitioning ? <Loader2 className="h-2.5 w-2.5 animate-spin" /> : null}
          {fields.status.name}
          <ChevronDown className="h-2.5 w-2.5" />
        </button>

        {/* Dropdown menu */}
        {showMenu && (
          <div className="absolute left-0 top-full mt-1 z-20 min-w-[160px] rounded-lg border border-border bg-[#1a1d27] shadow-xl py-1">
            {loadingTransitions ? (
              <div className="px-3 py-2 flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="h-3 w-3 animate-spin" /> Loading...
              </div>
            ) : transitions.length === 0 ? (
              <div className="px-3 py-2 text-xs text-muted-foreground">No transitions available</div>
            ) : (
              transitions.map((t) => (
                <button
                  key={t.id}
                  onClick={(e) => {
                    e.stopPropagation()
                    handleTransition(t)
                  }}
                  className="w-full text-left px-3 py-1.5 text-xs text-foreground hover:bg-secondary/80 transition-colors"
                >
                  {t.name}
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {/* Bottom row: priority, assignee, due date */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <PriorityIcon priority={fields.priority.name} />
          {fields.assignee && (
            <div
              className="h-5 w-5 rounded-full bg-gold/20 flex items-center justify-center shrink-0"
              title={fields.assignee.displayName}
            >
              <span className="text-[9px] font-semibold text-gold">
                {getInitials(fields.assignee.displayName)}
              </span>
            </div>
          )}
        </div>
        {fields.duedate && (
          <div
            className={cn(
              "flex items-center gap-1 text-[11px]",
              overdue ? "text-[#ef4444]" : "text-muted-foreground"
            )}
          >
            <Clock className="h-3 w-3" />
            {formatDate(fields.duedate)}
          </div>
        )}
      </div>
    </div>
  )
}
