import { StatCard } from "@/components/dashboard/stat-card"
import { RepoCard } from "@/components/dashboard/repo-card"
import { ComingSoonCard } from "@/components/dashboard/coming-soon-card"
import { getRepoData } from "@/lib/github"
import { Users, FileText, Mail, Rocket } from "lucide-react"

export const dynamic = "force-dynamic"

export default async function OverviewPage() {
  const repos = await getRepoData()

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Overview</h1>
        <p className="text-sm text-muted-foreground mt-1">Speaker Agent AI operations at a glance</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Waitlist Signups" value={0} trend="Collecting" icon={<Users className="h-4 w-4" />} />
        <StatCard label="Beta Applications" value={0} trend="Not yet open" icon={<Rocket className="h-4 w-4" />} />
        <StatCard label="Content Pieces" value={0} trend="Launching Monday" icon={<FileText className="h-4 w-4" />} />
        <StatCard label="DMs in Pipeline" value={0} trend="Pre-launch" icon={<Mail className="h-4 w-4" />} />
      </div>

      {/* Repo Health */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">Repository Health</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {repos.map((repo) => (
            <RepoCard key={repo.name} {...repo} />
          ))}
        </div>
      </div>

      {/* Coming Soon */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">Coming Soon</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ComingSoonCard
            title="Cold Email Engine"
            description="Automated outreach to speaker communities, conference organizers, and podcast hosts. Personalized at scale using Tony's voice."
          />
          <ComingSoonCard
            title="LinkedIn Influencer Scraping"
            description="Identify and track key influencers in speaking, consulting, and medical communities for strategic engagement."
          />
        </div>
      </div>

      {/* Integration Status Strip */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">Integrations</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { name: "GitHub", status: repos[0]?.status === "connected" ? "Connected" : "Not Connected", color: repos[0]?.status === "connected" ? "text-success" : "text-muted-foreground" },
            { name: "Railway", status: "Active", color: "text-success" },
            { name: "Slack", status: "Coming Soon", color: "text-muted-foreground" },
            { name: "Calendar", status: "Coming Soon", color: "text-muted-foreground" },
          ].map((item) => (
            <div key={item.name} className="rounded-lg border border-border bg-card p-3 text-center">
              <p className="text-xs text-muted-foreground">{item.name}</p>
              <p className={`text-xs font-medium mt-1 ${item.color}`}>{item.status}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
