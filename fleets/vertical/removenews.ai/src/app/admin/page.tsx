"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Users,
  FileText,
  TrendingUp,
  TrendingDown,
  Search,
  ChevronDown,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  CalendarDays,
  Lock,
  Loader2,
  AlertCircle,
  Mail,
  Globe,
  CheckCircle2,
  XCircle,
  Clock,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface Stats {
  totalLeads: number;
  totalSubmissions: number;
  conversionRate: string;
  leadsToday: number;
  leadsThisWeek: number;
}

interface Submission {
  id: string;
  article_url: string;
  scrape_status: string;
  letter_status: string;
  created_at: string;
  reasons?: string[];
  generated_letter?: string;
  editor_contact?: Record<string, string>;
  editorial_desk_contact?: Record<string, string>;
  scrape_data?: Record<string, unknown>;
  context_answers?: Record<string, string>;
}

interface Lead {
  id: string;
  name: string;
  email: string;
  opted_into_followup: boolean;
  created_at: string;
  submissions: Submission[];
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function StatusBadge({
  status,
  type,
}: {
  status: string;
  type: "scrape" | "letter";
}) {
  const colors: Record<string, string> = {
    COMPLETE: "bg-emerald-100 text-emerald-700",
    PROCESSING: "bg-blue-100 text-blue-700",
    GENERATING: "bg-blue-100 text-blue-700",
    PENDING: "bg-gray-100 text-gray-600",
    FAILED: "bg-red-100 text-red-700",
    QUEUED: "bg-gray-100 text-gray-600",
  };
  const icons: Record<string, React.ReactNode> = {
    COMPLETE: <CheckCircle2 className="w-3 h-3" />,
    PROCESSING: <Loader2 className="w-3 h-3 animate-spin" />,
    GENERATING: <Loader2 className="w-3 h-3 animate-spin" />,
    PENDING: <Clock className="w-3 h-3" />,
    FAILED: <XCircle className="w-3 h-3" />,
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${colors[status] || "bg-gray-100 text-gray-600"}`}
    >
      {icons[status]}
      {type === "scrape" ? "Scrape" : "Letter"}: {status}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  API helpers                                                        */
/* ------------------------------------------------------------------ */

async function apiFetch<T>(
  path: string,
  token: string
): Promise<{ data?: T; error?: string; status?: number }> {
  try {
    const res = await fetch(path, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) return { error: "Unauthorized", status: 401 };
    if (!res.ok) return { error: `Server error (${res.status})`, status: res.status };
    const data = await res.json();
    return { data };
  } catch {
    return { error: "Network error" };
  }
}

/* ------------------------------------------------------------------ */
/*  Password Gate                                                      */
/* ------------------------------------------------------------------ */

function PasswordGate({ onAuth }: { onAuth: (token: string) => void }) {
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pw.trim()) return;
    setLoading(true);
    setError("");

    const { error: apiErr, status } = await apiFetch<Stats>(
      "/api/admin/stats",
      pw
    );
    setLoading(false);

    if (status === 401) {
      setError("Invalid password.");
      return;
    }
    if (apiErr) {
      setError(apiErr);
      return;
    }

    localStorage.setItem("admin_token", pw);
    onAuth(pw);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-white rounded-2xl shadow-lg p-8"
      >
        <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-50 mx-auto mb-6">
          <Lock className="w-7 h-7 text-amber-600" />
        </div>
        <h1 className="text-xl font-bold text-center text-gray-900 mb-1">
          Admin Dashboard
        </h1>
        <p className="text-sm text-gray-500 text-center mb-6">
          Enter the admin password to continue
        </p>

        {error && (
          <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2 mb-4">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        <input
          type="password"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          placeholder="Password"
          className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent mb-4"
          autoFocus
        />

        <button
          type="submit"
          disabled={loading || !pw.trim()}
          className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg px-4 py-2.5 text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          Sign In
        </button>
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Stat Card                                                          */
/* ------------------------------------------------------------------ */

function StatCard({
  label,
  value,
  icon: Icon,
  trend,
  trendLabel,
}: {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  trend?: "up" | "down" | "neutral";
  trendLabel?: string;
}) {
  const borderColor =
    trend === "up"
      ? "border-l-emerald-500"
      : trend === "down"
        ? "border-l-red-400"
        : "border-l-amber-400";

  return (
    <div
      className={`bg-white rounded-xl shadow-sm border border-gray-200 border-l-4 ${borderColor} p-5`}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-gray-500">{label}</span>
        <div className="w-9 h-9 rounded-lg bg-gray-50 flex items-center justify-center">
          <Icon className="w-5 h-5 text-gray-400" />
        </div>
      </div>
      <div className="text-2xl font-bold text-gray-900">{value}</div>
      {trendLabel && (
        <div className="flex items-center gap-1 mt-1 text-xs">
          {trend === "up" && (
            <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
          )}
          {trend === "down" && (
            <TrendingDown className="w-3.5 h-3.5 text-red-400" />
          )}
          <span
            className={
              trend === "up"
                ? "text-emerald-600"
                : trend === "down"
                  ? "text-red-500"
                  : "text-gray-500"
            }
          >
            {trendLabel}
          </span>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Submission Detail (expandable)                                     */
/* ------------------------------------------------------------------ */

function SubmissionDetail({ sub }: { sub: Submission }) {
  const [showScrape, setShowScrape] = useState(false);
  const editor = sub.editor_contact;
  const desk = sub.editorial_desk_contact;

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-xl p-5 space-y-4">
      {/* Status */}
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={sub.scrape_status} type="scrape" />
        <StatusBadge status={sub.letter_status} type="letter" />
      </div>

      {/* Article URL */}
      <div>
        <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
          Article URL
        </h4>
        <a
          href={sub.article_url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-amber-600 hover:underline break-all"
        >
          {sub.article_url}
        </a>
      </div>

      {/* Reasons */}
      {sub.reasons && sub.reasons.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
            Reasons
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {sub.reasons.map((r, i) => (
              <span
                key={i}
                className="bg-amber-50 text-amber-700 text-xs font-medium px-2 py-0.5 rounded-full"
              >
                {r}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Generated Letter */}
      {sub.generated_letter && (
        <div>
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
            Generated Letter
          </h4>
          <div className="bg-white border border-gray-200 rounded-lg p-4 text-sm text-gray-700 whitespace-pre-wrap leading-relaxed max-h-64 overflow-y-auto">
            {sub.generated_letter}
          </div>
        </div>
      )}

      {/* Editor Contact */}
      {editor && Object.keys(editor).length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
            Editor Contact
          </h4>
          <div className="bg-white border border-gray-200 rounded-lg p-3 text-sm text-gray-700 space-y-1">
            {Object.entries(editor).map(([k, v]) => (
              <div key={k}>
                <span className="font-medium text-gray-500">{k}:</span>{" "}
                {String(v)}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Editorial Desk */}
      {desk && Object.keys(desk).length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
            Editorial Desk
          </h4>
          <div className="bg-white border border-gray-200 rounded-lg p-3 text-sm text-gray-700 space-y-1">
            {Object.entries(desk).map(([k, v]) => (
              <div key={k}>
                <span className="font-medium text-gray-500">{k}:</span>{" "}
                {String(v)}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Scrape Data (collapsible) */}
      {sub.scrape_data && (
        <div>
          <button
            onClick={() => setShowScrape(!showScrape)}
            className="flex items-center gap-1 text-xs font-semibold text-gray-500 uppercase tracking-wider hover:text-gray-700 transition-colors"
          >
            {showScrape ? (
              <ChevronDown className="w-3.5 h-3.5" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5" />
            )}
            Scrape Data (JSON)
          </button>
          {showScrape && (
            <pre className="mt-2 bg-gray-900 text-green-400 rounded-lg p-4 text-xs overflow-x-auto max-h-64 overflow-y-auto">
              {JSON.stringify(sub.scrape_data, null, 2)}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Lead Row (expandable)                                              */
/* ------------------------------------------------------------------ */

function LeadRow({
  lead,
  isExpanded,
  onToggle,
}: {
  lead: Lead;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const firstSub = lead.submissions[0];

  return (
    <>
      <tr
        onClick={onToggle}
        className="cursor-pointer hover:bg-amber-50/40 transition-colors border-b border-gray-100"
      >
        <td className="px-4 py-3">
          <ChevronDown
            className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${isExpanded ? "rotate-0" : "-rotate-90"}`}
          />
        </td>
        <td className="px-4 py-3 text-sm font-medium text-gray-900">
          {lead.name}
        </td>
        <td className="px-4 py-3 text-sm text-gray-600">{lead.email}</td>
        <td className="px-4 py-3 text-sm text-gray-600 max-w-[200px] truncate">
          {firstSub?.article_url ? (
            <a
              href={firstSub.article_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-600 hover:underline"
              onClick={(e) => e.stopPropagation()}
            >
              {new URL(firstSub.article_url).hostname}
            </a>
          ) : (
            <span className="text-gray-400">--</span>
          )}
        </td>
        <td className="px-4 py-3 text-sm text-gray-600">
          {firstSub?.reasons?.join(", ") || "--"}
        </td>
        <td className="px-4 py-3">
          {firstSub ? (
            <StatusBadge status={firstSub.scrape_status} type="scrape" />
          ) : (
            "--"
          )}
        </td>
        <td className="px-4 py-3">
          {firstSub ? (
            <StatusBadge status={firstSub.letter_status} type="letter" />
          ) : (
            "--"
          )}
        </td>
        <td className="px-4 py-3 text-center">
          {lead.opted_into_followup ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-500 mx-auto" />
          ) : (
            <XCircle className="w-4 h-4 text-gray-300 mx-auto" />
          )}
        </td>
        <td className="px-4 py-3 text-sm text-gray-500 whitespace-nowrap">
          {formatDate(lead.created_at)}
        </td>
      </tr>

      {isExpanded && (
        <tr>
          <td colSpan={9} className="px-4 py-4 bg-gray-50/60">
            <div className="space-y-3">
              {lead.submissions.length === 0 ? (
                <p className="text-sm text-gray-500 italic">
                  No submissions found.
                </p>
              ) : (
                lead.submissions.map((sub) => (
                  <SubmissionDetail key={sub.id} sub={sub} />
                ))
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Sidebar                                                            */
/* ------------------------------------------------------------------ */

function Sidebar({ onLogout }: { onLogout: () => void }) {
  return (
    <aside className="fixed inset-y-0 left-0 w-60 bg-gray-900 text-white flex flex-col z-20">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-gray-800">
        <div className="flex items-baseline gap-1">
          <span className="text-lg font-bold tracking-tight">RemoveNews</span>
          <sup className="text-[9px] font-semibold bg-amber-500 text-white px-1 py-0.5 rounded ml-0.5 -top-1.5 relative">
            AI
          </sup>
        </div>
        <span className="inline-block mt-1.5 text-[10px] font-semibold uppercase tracking-widest bg-gray-800 text-gray-400 px-2 py-0.5 rounded">
          Admin
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-gray-800 text-white text-sm font-medium">
          <LayoutDashboard className="w-4 h-4" />
          Dashboard
        </div>
      </nav>

      {/* Logout */}
      <div className="px-3 pb-4">
        <button
          onClick={onLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 text-sm transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}

/* ------------------------------------------------------------------ */
/*  Dashboard (main authenticated view)                                */
/* ------------------------------------------------------------------ */

function Dashboard({ token, onLogout }: { token: string; onLogout: () => void }) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 25,
    total: 0,
    totalPages: 0,
  });
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingLeads, setLoadingLeads] = useState(true);

  // Fetch stats
  useEffect(() => {
    setLoadingStats(true);
    apiFetch<Stats>("/api/admin/stats", token).then(({ data }) => {
      if (data) setStats(data);
      setLoadingStats(false);
    });
  }, [token]);

  // Fetch leads
  const fetchLeads = useCallback(
    (page: number, searchTerm: string) => {
      setLoadingLeads(true);
      const params = new URLSearchParams({
        page: String(page),
        limit: "25",
      });
      if (searchTerm) params.set("search", searchTerm);

      apiFetch<{ leads: Lead[]; pagination: Pagination }>(
        `/api/admin/leads?${params}`,
        token
      ).then(({ data }) => {
        if (data) {
          setLeads(data.leads);
          setPagination(data.pagination);
        }
        setLoadingLeads(false);
      });
    },
    [token]
  );

  useEffect(() => {
    fetchLeads(pagination.page, search);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, fetchLeads]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPagination((p) => ({ ...p, page: 1 }));
    setSearch(searchInput);
  };

  const goToPage = (page: number) => {
    setPagination((p) => ({ ...p, page }));
    fetchLeads(page, search);
    setExpandedId(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar onLogout={onLogout} />

      <main className="ml-60 p-6 lg:p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">
            Monitor leads, submissions, and conversion metrics
          </p>
        </div>

        {/* Stats Cards */}
        {loadingStats ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-xl border border-gray-200 p-5 animate-pulse"
              >
                <div className="h-4 bg-gray-200 rounded w-24 mb-3" />
                <div className="h-8 bg-gray-200 rounded w-16" />
              </div>
            ))}
          </div>
        ) : stats ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard
              label="Total Leads"
              value={stats.totalLeads}
              icon={Users}
              trend={stats.leadsThisWeek > 0 ? "up" : "neutral"}
              trendLabel={`${stats.leadsThisWeek} this week`}
            />
            <StatCard
              label="Total Submissions"
              value={stats.totalSubmissions}
              icon={FileText}
              trend="neutral"
            />
            <StatCard
              label="Conversion Rate"
              value={stats.conversionRate}
              icon={TrendingUp}
              trend="up"
              trendLabel="leads / submissions"
            />
            <StatCard
              label="Leads Today"
              value={stats.leadsToday}
              icon={CalendarDays}
              trend={stats.leadsToday > 0 ? "up" : "neutral"}
              trendLabel={stats.leadsToday > 0 ? "New today" : "None yet"}
            />
          </div>
        ) : null}

        {/* Leads Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Table Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between px-5 py-4 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900 mb-3 sm:mb-0">
              Leads
              {pagination.total > 0 && (
                <span className="text-sm font-normal text-gray-400 ml-2">
                  ({pagination.total})
                </span>
              )}
            </h2>

            <form onSubmit={handleSearch} className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by name or email..."
                className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
              />
            </form>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-4 py-3 w-10" />
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Article
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Reasons
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Scrape
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Letter
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center">
                    Follow-up
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody>
                {loadingLeads ? (
                  [...Array(5)].map((_, i) => (
                    <tr key={i} className="border-b border-gray-100">
                      {[...Array(9)].map((__, j) => (
                        <td key={j} className="px-4 py-3">
                          <div className="h-4 bg-gray-100 rounded animate-pulse" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : leads.length === 0 ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-4 py-12 text-center text-gray-400 text-sm"
                    >
                      {search
                        ? "No leads matching your search."
                        : "No leads yet."}
                    </td>
                  </tr>
                ) : (
                  leads.map((lead) => (
                    <LeadRow
                      key={lead.id}
                      lead={lead}
                      isExpanded={expandedId === lead.id}
                      onToggle={() =>
                        setExpandedId(expandedId === lead.id ? null : lead.id)
                      }
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100 text-sm">
              <span className="text-gray-500">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  disabled={pagination.page <= 1}
                  onClick={() => goToPage(pagination.page - 1)}
                  className="px-3 py-1.5 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>
                <button
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => goToPage(pagination.page + 1)}
                  className="px-3 py-1.5 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page Root                                                          */
/* ------------------------------------------------------------------ */

export default function AdminPage() {
  const [token, setToken] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);

  // Check for existing token
  useEffect(() => {
    const stored = localStorage.getItem("admin_token");
    if (stored) setToken(stored);
    setChecking(false);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    setToken(null);
  };

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-6 h-6 animate-spin text-amber-600" />
      </div>
    );
  }

  if (!token) {
    return <PasswordGate onAuth={setToken} />;
  }

  return <Dashboard token={token} onLogout={handleLogout} />;
}
