import { REPOS } from "./constants"

interface RepoData {
  name: string
  description: string
  lastCommit: string | null
  openIssues: number
  status: "connected" | "error" | "not-connected"
  updatedAt: string | null
}

export async function getRepoData(): Promise<RepoData[]> {
  const token = process.env.GITHUB_TOKEN

  if (!token) {
    return REPOS.map((repo) => ({
      name: repo.name,
      description: repo.description,
      lastCommit: null,
      openIssues: 0,
      status: "not-connected" as const,
      updatedAt: null,
    }))
  }

  const results = await Promise.allSettled(
    REPOS.map(async (repo) => {
      const headers: HeadersInit = {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github.v3+json",
      }

      const [repoRes, commitsRes] = await Promise.all([
        fetch(`https://api.github.com/repos/${repo.owner}/${repo.name}`, { headers, next: { revalidate: 300 } }),
        fetch(`https://api.github.com/repos/${repo.owner}/${repo.name}/commits?per_page=1`, { headers, next: { revalidate: 300 } }),
      ])

      if (!repoRes.ok) {
        return {
          name: repo.name,
          description: repo.description,
          lastCommit: null,
          openIssues: 0,
          status: "error" as const,
          updatedAt: null,
        }
      }

      const repoData = await repoRes.json()
      const commits = commitsRes.ok ? await commitsRes.json() : []

      return {
        name: repo.name,
        description: repo.description,
        lastCommit: commits[0]?.commit?.message || null,
        openIssues: repoData.open_issues_count || 0,
        status: "connected" as const,
        updatedAt: repoData.updated_at || null,
      }
    })
  )

  return results.map((result, i) => {
    if (result.status === "fulfilled") return result.value
    return {
      name: REPOS[i].name,
      description: REPOS[i].description,
      lastCommit: null,
      openIssues: 0,
      status: "error" as const,
      updatedAt: null,
    }
  })
}
