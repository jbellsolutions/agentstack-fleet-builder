import { NextRequest, NextResponse } from "next/server"
import {
  getProjects,
  getBoards,
  getSprints,
  getSprintIssues,
  getIssues,
  getIssue,
  createIssue,
  updateIssue,
  transitionIssue,
  getTransitions,
  getAssignableUsers,
  deleteIssue,
} from "@/lib/jira"

function checkConfig() {
  const hasJiraConfig = process.env.JIRA_URL && process.env.JIRA_API_TOKEN && process.env.JIRA_EMAIL
  if (!hasJiraConfig) {
    return NextResponse.json(
      { error: "Jira not connected — add JIRA_URL, JIRA_EMAIL, and JIRA_API_TOKEN to environment variables", connected: false },
      { status: 503 }
    )
  }
  return null
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const action = searchParams.get("action") || "issues"
  const projectKey = searchParams.get("project") || ""
  const boardId = searchParams.get("boardId")
  const sprintId = searchParams.get("sprintId")
  const status = searchParams.get("status") || undefined
  const issueKey = searchParams.get("issueKey") || ""

  // Return empty state if no Jira credentials configured
  const hasJiraConfig = process.env.JIRA_URL && process.env.JIRA_API_TOKEN && process.env.JIRA_EMAIL
  if (!hasJiraConfig) {
    return NextResponse.json({ issues: [], sprint: null, connected: false, message: "Jira not connected — add JIRA_URL, JIRA_EMAIL, and JIRA_API_TOKEN to environment variables" })
  }

  try {
    switch (action) {
      case "projects": {
        const projects = await getProjects()
        return NextResponse.json({ projects, connected: true })
      }

      case "boards": {
        const boards = await getBoards()
        return NextResponse.json({ boards, connected: true })
      }

      case "sprints": {
        if (!boardId) {
          return NextResponse.json({ error: "boardId required" }, { status: 400 })
        }
        const sprints = await getSprints(Number(boardId))
        return NextResponse.json({ sprints, connected: true })
      }

      case "sprint-issues": {
        if (!sprintId) {
          return NextResponse.json({ issues: [], sprint: null, connected: true, message: "No sprint ID provided" })
        }
        const issues = await getSprintIssues(Number(sprintId))
        return NextResponse.json({ issues, connected: true })
      }

      case "issues": {
        if (!projectKey) {
          return NextResponse.json({ issues: [], sprint: null, connected: true, message: "No project key provided" })
        }
        const issues = await getIssues(projectKey, { status })
        return NextResponse.json({ issues, connected: true })
      }

      case "issue": {
        if (!issueKey) {
          return NextResponse.json({ error: "issueKey required" }, { status: 400 })
        }
        const issue = await getIssue(issueKey)
        if (!issue) {
          return NextResponse.json({ error: "Issue not found" }, { status: 404 })
        }
        return NextResponse.json({ issue, connected: true })
      }

      case "transitions": {
        if (!issueKey) {
          return NextResponse.json({ error: "issueKey required" }, { status: 400 })
        }
        const transitions = await getTransitions(issueKey)
        return NextResponse.json({ transitions, connected: true })
      }

      case "users": {
        const project = projectKey || "SPEAK"
        const users = await getAssignableUsers(project)
        return NextResponse.json({ users, connected: true })
      }

      default: {
        return NextResponse.json({ issues: [], sprint: null, connected: true })
      }
    }
  } catch (error) {
    return NextResponse.json(
      { issues: [], sprint: null, connected: false, message: `Jira API error: ${error instanceof Error ? error.message : "Unknown error"}` }
    )
  }
}

export async function POST(request: NextRequest) {
  const configErr = checkConfig()
  if (configErr) return configErr

  try {
    const body = await request.json()
    const { projectKey, summary, description, issueType, priority, assignee, dueDate } = body

    if (!projectKey || !summary) {
      return NextResponse.json({ error: "projectKey and summary are required" }, { status: 400 })
    }

    const issue = await createIssue(projectKey, {
      summary,
      description,
      issuetype: issueType,
      priority,
      assignee,
      duedate: dueDate,
    })

    return NextResponse.json({ issue, success: true })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create issue" },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  const configErr = checkConfig()
  if (configErr) return configErr

  try {
    const body = await request.json()
    const { issueKey, transition, assignee, priority, summary, description, duedate } = body

    if (!issueKey) {
      return NextResponse.json({ error: "issueKey is required" }, { status: 400 })
    }

    // Handle status transition
    if (transition) {
      await transitionIssue(issueKey, transition)
    }

    // Handle field updates (only if any field update is provided)
    const hasFieldUpdate = summary !== undefined || description !== undefined ||
      priority !== undefined || assignee !== undefined || duedate !== undefined
    if (hasFieldUpdate) {
      await updateIssue(issueKey, { summary, description, priority, assignee, duedate })
    }

    // Return the updated issue
    const updated = await getIssue(issueKey)
    return NextResponse.json({ issue: updated, success: true })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update issue" },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  const configErr = checkConfig()
  if (configErr) return configErr

  try {
    const { searchParams } = request.nextUrl
    const issueKey = searchParams.get("issueKey")

    if (!issueKey) {
      return NextResponse.json({ error: "issueKey is required" }, { status: 400 })
    }

    await deleteIssue(issueKey)
    return NextResponse.json({ success: true, deleted: issueKey })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to delete issue" },
      { status: 500 }
    )
  }
}
