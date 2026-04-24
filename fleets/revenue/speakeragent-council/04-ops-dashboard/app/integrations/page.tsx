import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { GitBranch, Server, Globe, MessageSquare, CalendarDays, ListChecks } from "lucide-react"

const integrations = [
  {
    name: "GitHub",
    icon: GitBranch,
    description: "6 repositories linked for commit tracking, issue monitoring, and deploy status.",
    status: "connected",
    details: "speakeragent-linkedin, speakeragent-waitlist, speakeragent-api, speakeragent-frontend, speakeragent-ops, titans-content-multiplier-pipeline",
  },
  {
    name: "Railway",
    icon: Server,
    description: "Waitlist landing page deployment and hosting. Auto-deploys from GitHub.",
    status: "connected",
    details: "speakeragent-waitlist deployed and active",
  },
  {
    name: "Vercel",
    icon: Globe,
    description: "Frontend dashboard deployment with preview environments.",
    status: "connected",
    details: "speakeragent-frontend with auto-deploy on push",
  },
  {
    name: "Slack",
    icon: MessageSquare,
    description: "Team notifications, deployment alerts, and operational updates.",
    status: "coming-soon",
    details: "Planned: deploy notifications, daily digest, error alerts",
  },
  {
    name: "Google Calendar",
    icon: CalendarDays,
    description: "Content publishing schedule synced with Google Calendar.",
    status: "coming-soon",
    details: "Planned: auto-create events for content publish dates, beta user onboarding calls",
  },
  {
    name: "ClickUp",
    icon: ListChecks,
    description: "Project management connected via MCP integration in Claude Code.",
    status: "connected",
    details: "Connected via MCP — task management, sprint planning, and GTM tracking",
  },
]

export default function IntegrationsPage() {
  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Integrations</h1>
        <p className="text-sm text-muted-foreground mt-1">Connected services and platforms</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {integrations.map((integration) => (
          <Card key={integration.name}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center">
                    <integration.icon className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div>
                    <CardTitle className="text-base">{integration.name}</CardTitle>
                  </div>
                </div>
                <Badge
                  variant={integration.status === "connected" ? "success" : "secondary"}
                >
                  {integration.status === "connected" ? "Connected" : "Coming Soon"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="mb-2">{integration.description}</CardDescription>
              <p className="text-xs text-muted-foreground/70">{integration.details}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
