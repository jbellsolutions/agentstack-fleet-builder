// Jira Cloud REST API client
// Uses basic auth: base64(email:api_token)

const JIRA_URL = process.env.JIRA_URL || "https://usingaitoscale.atlassian.net"
const JIRA_EMAIL = process.env.JIRA_EMAIL || "justin@usingaitoscale.com"
const JIRA_API_TOKEN = process.env.JIRA_API_TOKEN || ""

function getHeaders(): HeadersInit {
  const encoded = Buffer.from(`${JIRA_EMAIL}:${JIRA_API_TOKEN}`).toString("base64")
  return {
    Authorization: `Basic ${encoded}`,
    Accept: "application/json",
    "Content-Type": "application/json",
  }
}

function isConfigured(): boolean {
  return !!JIRA_API_TOKEN
}

export interface JiraProject {
  id: string
  key: string
  name: string
  avatarUrls?: Record<string, string>
}

export interface JiraBoard {
  id: number
  name: string
  type: string
  location?: { projectKey: string; name: string }
}

export interface JiraSprint {
  id: number
  name: string
  state: string
  startDate?: string
  endDate?: string
  completeDate?: string
  goal?: string
}

export interface JiraUser {
  accountId: string
  displayName: string
  avatarUrls?: Record<string, string>
}

export interface JiraIssue {
  id: string
  key: string
  fields: {
    summary: string
    status: { name: string; statusCategory: { key: string; name: string } }
    priority: { name: string; id: string }
    assignee: JiraUser | null
    created: string
    updated: string
    duedate: string | null
    issuetype: { name: string; iconUrl?: string }
    labels: string[]
    description?: unknown
  }
}

// ---- API Functions ----

export async function getProjects(): Promise<JiraProject[]> {
  if (!isConfigured()) return []
  try {
    const res = await fetch(`${JIRA_URL}/rest/api/3/project`, {
      headers: getHeaders(),
      next: { revalidate: 300 },
    })
    if (!res.ok) return []
    return await res.json()
  } catch {
    return []
  }
}

export async function getBoards(): Promise<JiraBoard[]> {
  if (!isConfigured()) return []
  try {
    const res = await fetch(`${JIRA_URL}/rest/agile/1.0/board`, {
      headers: getHeaders(),
      next: { revalidate: 300 },
    })
    if (!res.ok) return []
    const data = await res.json()
    return data.values || []
  } catch {
    return []
  }
}

export async function getSprints(boardId: number): Promise<JiraSprint[]> {
  if (!isConfigured()) return []
  try {
    const res = await fetch(
      `${JIRA_URL}/rest/agile/1.0/board/${boardId}/sprint?state=active,future`,
      { headers: getHeaders(), next: { revalidate: 120 } }
    )
    if (!res.ok) return []
    const data = await res.json()
    return data.values || []
  } catch {
    return []
  }
}

export async function getSprintIssues(sprintId: number): Promise<JiraIssue[]> {
  if (!isConfigured()) return []
  try {
    const res = await fetch(
      `${JIRA_URL}/rest/agile/1.0/sprint/${sprintId}/issue?maxResults=100&fields=summary,status,priority,assignee,created,updated,duedate,issuetype,labels`,
      { headers: getHeaders(), next: { revalidate: 60 } }
    )
    if (!res.ok) return []
    const data = await res.json()
    return data.issues || []
  } catch {
    return []
  }
}

export async function getIssues(
  projectKey: string,
  options?: { status?: string; assignee?: string; maxResults?: number }
): Promise<JiraIssue[]> {
  if (!isConfigured()) return []
  try {
    const jqlParts = [`project = "${projectKey}"`]
    if (options?.status) jqlParts.push(`status = "${options.status}"`)
    if (options?.assignee) jqlParts.push(`assignee = "${options.assignee}"`)
    const jql = encodeURIComponent(jqlParts.join(" AND ") + " ORDER BY created DESC")
    const max = options?.maxResults || 50

    const res = await fetch(
      `${JIRA_URL}/rest/api/3/search?jql=${jql}&maxResults=${max}&fields=summary,status,priority,assignee,created,updated,duedate,issuetype,labels`,
      { headers: getHeaders(), next: { revalidate: 60 } }
    )
    if (!res.ok) return []
    const data = await res.json()
    return data.issues || []
  } catch {
    return []
  }
}

export async function getIssue(issueKey: string): Promise<JiraIssue | null> {
  if (!isConfigured()) return null
  try {
    const res = await fetch(
      `${JIRA_URL}/rest/api/3/issue/${issueKey}?fields=summary,status,priority,assignee,created,updated,duedate,issuetype,labels,description`,
      { headers: getHeaders(), next: { revalidate: 60 } }
    )
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

// ---- Write Operations ----

export interface JiraTransition {
  id: string
  name: string
  to: { id: string; name: string; statusCategory: { key: string; name: string } }
}

export async function createIssue(
  projectKey: string,
  fields: {
    summary: string
    description?: string
    issuetype?: string
    priority?: string
    assignee?: string
    duedate?: string
  }
): Promise<JiraIssue | null> {
  if (!isConfigured()) return null
  const body: Record<string, unknown> = {
    fields: {
      project: { key: projectKey },
      summary: fields.summary,
      issuetype: { name: fields.issuetype || "Task" },
    },
  }
  const f = body.fields as Record<string, unknown>
  if (fields.description) {
    f.description = {
      version: 1,
      type: "doc",
      content: [{ type: "paragraph", content: [{ type: "text", text: fields.description }] }],
    }
  }
  if (fields.priority) f.priority = { name: fields.priority }
  if (fields.assignee) f.assignee = { accountId: fields.assignee }
  if (fields.duedate) f.duedate = fields.duedate

  const res = await fetch(`${JIRA_URL}/rest/api/3/issue`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const errText = await res.text()
    throw new Error(`Failed to create issue: ${res.status} ${errText}`)
  }
  const created = await res.json()
  // Fetch full issue to return consistent shape
  return getIssue(created.key)
}

export async function updateIssue(
  issueKey: string,
  fields: {
    summary?: string
    description?: string
    priority?: string
    assignee?: string | null
    duedate?: string | null
  }
): Promise<JiraIssue | null> {
  if (!isConfigured()) return null
  const update: Record<string, unknown> = {}
  if (fields.summary !== undefined) update.summary = fields.summary
  if (fields.description !== undefined) {
    update.description = fields.description
      ? {
          version: 1,
          type: "doc",
          content: [{ type: "paragraph", content: [{ type: "text", text: fields.description }] }],
        }
      : null
  }
  if (fields.priority !== undefined) update.priority = { name: fields.priority }
  if (fields.assignee !== undefined) {
    update.assignee = fields.assignee ? { accountId: fields.assignee } : null
  }
  if (fields.duedate !== undefined) update.duedate = fields.duedate

  const res = await fetch(`${JIRA_URL}/rest/api/3/issue/${issueKey}`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify({ fields: update }),
  })
  if (!res.ok) {
    const errText = await res.text()
    throw new Error(`Failed to update issue: ${res.status} ${errText}`)
  }
  return getIssue(issueKey)
}

export async function transitionIssue(
  issueKey: string,
  transitionId: string
): Promise<void> {
  if (!isConfigured()) return
  const res = await fetch(`${JIRA_URL}/rest/api/3/issue/${issueKey}/transitions`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ transition: { id: transitionId } }),
  })
  if (!res.ok) {
    const errText = await res.text()
    throw new Error(`Failed to transition issue: ${res.status} ${errText}`)
  }
}

export async function getTransitions(issueKey: string): Promise<JiraTransition[]> {
  if (!isConfigured()) return []
  try {
    const res = await fetch(
      `${JIRA_URL}/rest/api/3/issue/${issueKey}/transitions`,
      { headers: getHeaders() }
    )
    if (!res.ok) return []
    const data = await res.json()
    return data.transitions || []
  } catch {
    return []
  }
}

export async function getAssignableUsers(projectKey: string): Promise<JiraUser[]> {
  if (!isConfigured()) return []
  try {
    const res = await fetch(
      `${JIRA_URL}/rest/api/3/user/assignable/search?project=${projectKey}&maxResults=50`,
      { headers: getHeaders() }
    )
    if (!res.ok) return []
    return await res.json()
  } catch {
    return []
  }
}

export async function deleteIssue(issueKey: string): Promise<void> {
  if (!isConfigured()) return
  const res = await fetch(`${JIRA_URL}/rest/api/3/issue/${issueKey}`, {
    method: "DELETE",
    headers: getHeaders(),
  })
  if (!res.ok) {
    const errText = await res.text()
    throw new Error(`Failed to delete issue: ${res.status} ${errText}`)
  }
}

// ---- Mock Data ----

export function getMockIssues(): JiraIssue[] {
  const now = new Date()
  const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000)
  const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000)
  const fiveDaysAgo = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000)
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
  const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000)
  const yesterday = new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000)
  const tomorrow = new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000)
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
  const twoWeeksOut = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000)

  const mockUser = (name: string): JiraUser => ({
    accountId: name.toLowerCase().replace(/\s/g, ""),
    displayName: name,
  })

  const makeIssue = (
    num: number,
    summary: string,
    statusName: string,
    statusCat: string,
    priorityName: string,
    priorityId: string,
    assigneeName: string | null,
    created: Date,
    duedate: Date | null
  ): JiraIssue => ({
    id: String(10000 + num),
    key: `SPEAK-${num}`,
    fields: {
      summary,
      status: { name: statusName, statusCategory: { key: statusCat, name: statusCat === "new" ? "To Do" : statusCat === "indeterminate" ? "In Progress" : "Done" } },
      priority: { name: priorityName, id: priorityId },
      assignee: assigneeName ? mockUser(assigneeName) : null,
      created: created.toISOString(),
      updated: now.toISOString(),
      duedate: duedate ? duedate.toISOString().split("T")[0] : null,
      issuetype: { name: "Task" },
      labels: [],
    },
  })

  return [
    // To Do (4)
    makeIssue(101, "Set up LinkedIn content calendar", "To Do", "new", "High", "2", "Tony D", oneWeekAgo, nextWeek),
    makeIssue(102, "Research competitor speaker positioning", "To Do", "new", "Medium", "3", null, fiveDaysAgo, twoWeeksOut),
    makeIssue(103, "Draft email nurture sequence templates", "To Do", "new", "High", "2", "Justin M", yesterday, nextWeek),
    makeIssue(104, "Configure analytics tracking pixels", "To Do", "new", "Low", "4", "Tony D", twoDaysAgo, twoWeeksOut),
    // In Progress (4)
    makeIssue(105, "Configure cold email infrastructure", "In Progress", "indeterminate", "Highest", "1", "Justin M", twoWeeksAgo, tomorrow),
    makeIssue(106, "Build landing page A/B variants", "In Progress", "indeterminate", "High", "2", "Tony D", oneWeekAgo, nextWeek),
    makeIssue(107, "Implement CRM webhook integrations", "In Progress", "indeterminate", "Medium", "3", "Justin M", fiveDaysAgo, twoWeeksOut),
    makeIssue(108, "Set up automated social posting pipeline", "In Progress", "indeterminate", "High", "2", "Tony D", threeDaysAgo, nextWeek),
    // In Review (3)
    makeIssue(109, "Review beta user applications", "In Review", "indeterminate", "Highest", "1", "Justin M", twoWeeksAgo, yesterday),
    makeIssue(110, "QA speaker profile onboarding flow", "In Review", "indeterminate", "Medium", "3", "Tony D", oneWeekAgo, tomorrow),
    makeIssue(111, "Audit outreach email deliverability", "In Review", "indeterminate", "High", "2", "Justin M", fiveDaysAgo, nextWeek),
    // Done (3)
    makeIssue(112, "Deploy ops dashboard v1.0", "Done", "done", "Highest", "1", "Tony D", twoWeeksAgo, oneWeekAgo),
    makeIssue(113, "Set up GitHub CI/CD pipeline", "Done", "done", "High", "2", "Justin M", twoWeeksAgo, fiveDaysAgo),
    makeIssue(114, "Create brand style guide for outreach", "Done", "done", "Medium", "3", "Tony D", oneWeekAgo, threeDaysAgo),
  ]
}

export function getMockSprint(): JiraSprint {
  const now = new Date()
  const sprintStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
  const sprintEnd = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
  return {
    id: 1,
    name: "Sprint 3 — GTM Launch Prep",
    state: "active",
    startDate: sprintStart.toISOString(),
    endDate: sprintEnd.toISOString(),
    goal: "Complete cold email infra and landing page variants",
  }
}
