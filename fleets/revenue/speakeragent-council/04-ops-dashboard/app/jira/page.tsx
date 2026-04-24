"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { SprintHeader } from "@/components/jira/sprint-header"
import { KanbanBoard } from "@/components/jira/kanban-board"
import { IssueTable } from "@/components/jira/issue-table"
import { CreateTicketDialog } from "@/components/jira/create-ticket-dialog"
import { IssueDetailSheet } from "@/components/jira/issue-detail-sheet"
import { RefreshCw, ExternalLink, Plus, Clock } from "lucide-react"
import { Toaster } from "sonner"
import type { JiraIssue, JiraSprint } from "@/lib/jira"

const AUTO_REFRESH_MS = 300000 // 5 minutes

function formatTimeSince(date: Date): string {
  const diffMs = Date.now() - date.getTime()
  const diffSec = Math.floor(diffMs / 1000)
  if (diffSec < 60) return "just now"
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin === 1) return "1 minute ago"
  if (diffMin < 60) return `${diffMin} minutes ago`
  const diffHr = Math.floor(diffMin / 60)
  return `${diffHr}h ago`
}

export default function JiraPage() {
  const [issues, setIssues] = useState<JiraIssue[]>([])
  const [sprint, setSprint] = useState<JiraSprint | null>(null)
  const [isMock, setIsMock] = useState(true)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [lastSynced, setLastSynced] = useState<Date | null>(null)
  const [syncFlash, setSyncFlash] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [selectedIssue, setSelectedIssue] = useState<JiraIssue | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [, setTick] = useState(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const loadData = useCallback(async (silent = false) => {
    if (!silent) setRefreshing(true)
    try {
      const res = await fetch("/api/jira?action=sprint-issues")
      if (res.ok) {
        const data = await res.json()
        setIssues(data.issues || [])
        setSprint(data.sprint || null)
        setIsMock(data.isMock ?? true)
        setLastSynced(new Date())
        // Flash indicator on silent refresh
        if (silent) {
          setSyncFlash(true)
          setTimeout(() => setSyncFlash(false), 1500)
        }
      }
    } catch {
      // Will show mock data via API fallback
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  // Initial load
  useEffect(() => {
    loadData()
  }, [loadData])

  // Auto-refresh every 5 minutes
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      loadData(true)
    }, AUTO_REFRESH_MS)
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [loadData])

  // Update "last synced" display every 30s
  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 30000)
    return () => clearInterval(timer)
  }, [])

  const handleRefresh = () => {
    setRefreshing(true)
    loadData()
  }

  const handleCardClick = (issue: JiraIssue) => {
    setSelectedIssue(issue)
    setDetailOpen(true)
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <Toaster position="top-right" theme="dark" />
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Jira Board</h1>
            <p className="text-sm text-muted-foreground mt-1">Loading project data...</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="space-y-3">
              <div className="h-7 w-24 bg-secondary rounded-md animate-pulse" />
              <div className="space-y-2">
                <div className="h-24 bg-[#1a1d27] rounded-lg animate-pulse" />
                <div className="h-24 bg-[#1a1d27] rounded-lg animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <Toaster position="top-right" theme="dark" />

      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Jira Board</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isMock ? (
              "Showing sample data — connect Jira API token for live data"
            ) : (
              <>
                {issues.length} issue{issues.length !== 1 ? "s" : ""} in current sprint
              </>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Last synced indicator */}
          {lastSynced && (
            <div
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs text-muted-foreground rounded-lg border border-border/50 transition-all ${
                syncFlash ? "border-gold/50 bg-gold/5" : ""
              }`}
            >
              <Clock className={`h-3 w-3 ${syncFlash ? "text-gold" : ""}`} />
              Last synced: {formatTimeSince(lastSynced)}
            </div>
          )}

          {!isMock && (
            <a
              href="https://usingaitoscale.atlassian.net"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs text-muted-foreground hover:text-foreground border border-border rounded-lg transition-colors"
            >
              Open Jira
              <ExternalLink className="h-3 w-3" />
            </a>
          )}

          {/* Create Ticket button */}
          <button
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm bg-gold text-background rounded-lg hover:bg-gold/90 font-medium"
          >
            <Plus className="h-3.5 w-3.5" />
            Create Ticket
          </button>

          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm border border-border text-foreground rounded-lg hover:bg-secondary disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Sprint overview */}
      {sprint && <SprintHeader sprint={sprint} issues={issues} />}

      {/* Kanban board */}
      <div>
        <h3 className="text-sm font-semibold text-foreground mb-3">Kanban Board</h3>
        <KanbanBoard
          issues={issues}
          onCardClick={handleCardClick}
          onRefresh={() => loadData(true)}
        />
      </div>

      {/* Issue list table */}
      <IssueTable
        issues={issues}
        onRowClick={handleCardClick}
        onRefresh={() => loadData(true)}
      />

      {/* Create Ticket Dialog */}
      <CreateTicketDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={() => loadData(true)}
      />

      {/* Issue Detail Sheet */}
      <IssueDetailSheet
        issue={selectedIssue}
        open={detailOpen}
        onClose={() => { setDetailOpen(false); setSelectedIssue(null) }}
        onUpdated={() => loadData(true)}
      />
    </div>
  )
}
