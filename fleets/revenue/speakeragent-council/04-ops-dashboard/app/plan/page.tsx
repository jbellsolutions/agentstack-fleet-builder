"use client"

import { useState, useEffect, useCallback } from "react"
import { PhaseAccordion } from "@/components/plan/phase-accordion"
import { AddTaskDialog } from "@/components/plan/add-task-dialog"
import { PHASES } from "@/lib/constants"
import { Plus, Target, Zap, TrendingUp } from "lucide-react"

interface Task {
  id: string
  phase: string
  title: string
  status: string
  dueDate: string
}

const TODAY_FOCUS = [
  { label: "GTM kickoff call with Tony", tag: "TODAY", color: "text-gold border-gold/30 bg-gold/10" },
  { label: "Push alpha page live to Railway", tag: "DEPLOY", color: "text-emerald-400 border-emerald-400/30 bg-emerald-400/10" },
  { label: "Send first alpha invite emails", tag: "ALPHA", color: "text-purple-400 border-purple-400/30 bg-purple-400/10" },
  { label: "Sign GTM agreement", tag: "ACTION", color: "text-blue-400 border-blue-400/30 bg-blue-400/10" },
]

const WHERE_WE_ARE = [
  { label: "Ops dashboard live", done: true },
  { label: "Waitlist + beta page deployed", done: true },
  { label: "Alpha program fully built", done: true },
  { label: "Tony's voice system complete (Powell, Marquet, Sinek)", done: true },
  { label: "Origin story post published", done: true },
  { label: "GTM agreement delivered", done: true },
  { label: "Alpha invite email written (3 versions)", done: true },
  { label: "Alpha page deployed to Railway", done: false },
  { label: "GTM agreement signed", done: false },
  { label: "Email system configured", done: false },
]

const TIMELINE = [
  {
    period: "Week 1",
    dates: "Mar 27 – Apr 2",
    color: "border-pink-500 text-pink-400",
    dot: "bg-pink-500",
    items: [
      "Sign GTM agreement",
      "Set up email sending infrastructure",
      "Send alpha invites — Tony's personal network",
      "Finalize 30-day content calendar with Tony",
    ],
    parallel: null,
  },
  {
    period: "Week 2",
    dates: "Apr 3 – Apr 9",
    color: "border-blue-400 text-blue-400",
    dot: "bg-blue-400",
    items: [
      "LinkedIn: Gameday data story + Marketing ROI reveal",
      "Start daily commenting routine (5-10 posts/day)",
    ],
    parallel: {
      color: "text-emerald-400",
      label: "Soft launch begins",
      items: [
        "Email sequence goes live to waitlist",
        "First 5 alpha members onboarded (call + setup)",
      ],
    },
  },
  {
    period: "Weeks 3–5",
    dates: "Apr 10 – May 1",
    color: "border-blue-400 text-blue-400",
    dot: "bg-blue-400",
    items: [
      "LinkedIn: Navy rescue, AI builder, Operator Advantage, Wall Street, SIPC",
      "Connection campaigns: medical + clinical + consultants",
      "DM every engaged follower",
    ],
    parallel: {
      color: "text-emerald-400",
      label: "Beta activation (parallel)",
      items: [
        "Cold email engine activated — Week 3",
        "Beta selection: 20–40 from waitlist, ongoing intake",
        "White-glove onboarding: first match in 24 hrs",
        "Hit 20 alpha founding members",
      ],
    },
  },
  {
    period: "Weeks 5–8",
    dates: "May 1 – May 21",
    color: "border-blue-400 text-blue-400",
    dot: "bg-blue-400",
    items: [
      "Reveal sequence: Build Story → $151K proof → full waitlist reveal",
      "Launch The Operator's Edge newsletter",
      "Ongoing DMs + commenting",
    ],
    parallel: {
      color: "text-emerald-400",
      label: "Beta momentum (parallel)",
      items: [
        "Collect first beta results and wins",
        "April alpha check-in — feedback loop",
        "Waitlist nurture 2x/week",
      ],
    },
  },
  {
    period: "Month 2",
    dates: "May 1 – Jun 25",
    color: "border-gold text-gold",
    dot: "bg-gold",
    items: [
      "All three engines firing simultaneously",
      "3+ written case studies collected",
      "Podcast outreach activated — Tony as guest",
      "Pro paid tier opens (alpha stays free forever)",
      "Scale cold email based on reply rates",
    ],
    parallel: null,
  },
]

const KPIS = [
  {
    day: "Day 30",
    date: "Apr 26",
    color: "border-pink-500/40 bg-pink-500/5",
    label: "text-pink-400",
    targets: ["20 alpha members onboarded", "50+ waitlist signups", "12+ LinkedIn posts live", "Cold email engine sending"],
  },
  {
    day: "Day 60",
    date: "May 26",
    color: "border-blue-400/40 bg-blue-400/5",
    label: "text-blue-400",
    targets: ["40+ beta users active", "100+ waitlist signups", "3+ case studies written", "Consistent inbound from cold email"],
  },
  {
    day: "Day 90",
    date: "Jun 25",
    color: "border-gold/40 bg-gold/5",
    label: "text-gold",
    targets: ["3+ podcast bookings confirmed", "First MRR signal (Pro subscribers)", "5K+ LinkedIn followers or 500K+ impressions", "GTM running autonomously"],
  },
]

export default function PlanPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [activeView, setActiveView] = useState<"timeline" | "tasks">("timeline")

  const loadTasks = useCallback(async () => {
    try {
      const res = await fetch("/api/tasks")
      if (res.ok) {
        const data = await res.json()
        setTasks(data)
      }
    } catch {
      // silent
    }
  }, [])

  useEffect(() => {
    loadTasks()
  }, [loadTasks])

  const handleToggleTask = async (id: string, newStatus: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status: newStatus } : t)))
    try {
      await fetch("/api/tasks", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      })
    } catch {
      loadTasks()
    }
  }

  const handleAddTask = async (task: { phase: string; title: string; dueDate: string }) => {
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(task),
      })
      if (res.ok) {
        const newTask = await res.json()
        setTasks((prev) => [...prev, newTask])
      }
    } catch {
      // silent
    }
  }

  const doneCount = tasks.filter((t) => t.status === "done").length
  const totalCount = tasks.length
  const overallProgress = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">GTM Plan — 90 Days</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Mar 27 – Jun 25, 2026 · {doneCount} of {totalCount} tasks complete ({overallProgress}%)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-border overflow-hidden text-sm">
            <button
              onClick={() => setActiveView("timeline")}
              className={`px-3 py-1.5 ${activeView === "timeline" ? "bg-gold text-background font-semibold" : "text-muted-foreground hover:text-foreground"}`}
            >
              Timeline
            </button>
            <button
              onClick={() => setActiveView("tasks")}
              className={`px-3 py-1.5 ${activeView === "tasks" ? "bg-gold text-background font-semibold" : "text-muted-foreground hover:text-foreground"}`}
            >
              Tasks
            </button>
          </div>
          {activeView === "tasks" && (
            <button
              onClick={() => setShowAddDialog(true)}
              className="inline-flex items-center gap-2 px-3 py-2 text-sm bg-gold text-background rounded-lg hover:bg-gold/90"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          )}
        </div>
      </div>

      {/* Overall Progress Bar */}
      <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
        <div className="h-full bg-gold rounded-full transition-all" style={{ width: `${overallProgress}%` }} />
      </div>

      {/* Today's Focus */}
      <div className="rounded-xl border border-gold/20 bg-gold/5 p-5">
        <div className="flex items-center gap-2 mb-4">
          <Zap className="h-4 w-4 text-gold" />
          <h2 className="text-sm font-semibold text-gold uppercase tracking-wider">Today's Focus — March 27</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {TODAY_FOCUS.map((item) => (
            <div key={item.label} className={`flex items-center justify-between rounded-lg border px-4 py-3 ${item.color}`}>
              <span className="text-sm font-medium">{item.label}</span>
              <span className={`text-xs font-bold px-2 py-0.5 rounded border ${item.color}`}>{item.tag}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Where We Are */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <Target className="h-4 w-4 text-emerald-400" />
          <h2 className="text-sm font-semibold text-emerald-400 uppercase tracking-wider">Where We Are</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {WHERE_WE_ARE.map((item) => (
            <div key={item.label} className="flex items-center gap-3 text-sm">
              <span className={`h-2 w-2 rounded-full flex-shrink-0 ${item.done ? "bg-emerald-400" : "bg-yellow-500"}`} />
              <span className={item.done ? "text-foreground" : "text-yellow-400"}>{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* TIMELINE VIEW */}
      {activeView === "timeline" && (
        <div className="space-y-4">

          {/* 90-Day Timeline */}
          <div className="rounded-xl border border-border bg-card p-5 space-y-6">
            <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">90-Day Execution Timeline</h2>
            <div className="relative">
              {/* Vertical line */}
              <div className="absolute left-3 top-2 bottom-2 w-px bg-border" />
              <div className="space-y-8 pl-10">
                {TIMELINE.map((block) => (
                  <div key={block.period} className="relative">
                    {/* Dot */}
                    <div className={`absolute -left-7 top-1 h-3 w-3 rounded-full border-2 border-background ${block.dot}`} />
                    {/* Header */}
                    <div className="flex items-baseline gap-3 mb-3">
                      <span className={`text-sm font-bold ${block.color.split(" ")[1]}`}>{block.period}</span>
                      <span className="text-xs text-muted-foreground">{block.dates}</span>
                    </div>
                    <div className={`grid gap-4 ${block.parallel ? "sm:grid-cols-2" : "grid-cols-1"}`}>
                      {/* Main track */}
                      <div>
                        <div className="text-xs font-semibold text-blue-400 uppercase tracking-wide mb-2">Content + Engagement</div>
                        <ul className="space-y-1">
                          {block.items.map((item) => (
                            <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                              <span className="text-blue-400 mt-0.5">→</span>
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                      {/* Parallel track */}
                      {block.parallel && (
                        <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
                          <div className={`text-xs font-semibold uppercase tracking-wide mb-2 ${block.parallel.color}`}>{block.parallel.label}</div>
                          <ul className="space-y-1">
                            {block.parallel.items.map((item) => (
                              <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                                <span className="text-emerald-400 mt-0.5">→</span>
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 90-Day KPIs */}
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="h-4 w-4 text-purple-400" />
              <h2 className="text-sm font-semibold text-purple-400 uppercase tracking-wider">90-Day KPI Checkpoints</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {KPIS.map((kpi) => (
                <div key={kpi.day} className={`rounded-lg border p-4 ${kpi.color}`}>
                  <div className={`text-sm font-bold mb-0.5 ${kpi.label}`}>{kpi.day}</div>
                  <div className="text-xs text-muted-foreground mb-3">{kpi.date}</div>
                  <ul className="space-y-1.5">
                    {kpi.targets.map((t) => (
                      <li key={t} className="flex items-start gap-2 text-xs text-muted-foreground">
                        <span className={`mt-0.5 ${kpi.label}`}>✓</span>
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TASKS VIEW */}
      {activeView === "tasks" && (
        <div className="space-y-4">
          {PHASES.map((phase) => (
            <PhaseAccordion
              key={phase.id}
              phase={phase}
              tasks={tasks.filter((t) => t.phase === phase.id)}
              onToggleTask={handleToggleTask}
            />
          ))}
        </div>
      )}

      {showAddDialog && (
        <AddTaskDialog onClose={() => setShowAddDialog(false)} onAdd={handleAddTask} />
      )}
    </div>
  )
}
