import { Sparkles } from "lucide-react"

interface ComingSoonCardProps {
  title: string
  description: string
}

export function ComingSoonCard({ title, description }: ComingSoonCardProps) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-card/50 p-5 flex items-start gap-4">
      <div className="w-9 h-9 rounded-lg bg-gold/10 flex items-center justify-center shrink-0">
        <Sparkles className="h-4 w-4 text-gold" />
      </div>
      <div>
        <h3 className="text-sm font-medium text-foreground mb-1">{title}</h3>
        <p className="text-xs text-muted-foreground">{description}</p>
        <span className="inline-block mt-2 text-[10px] font-medium text-gold bg-gold/10 px-2 py-0.5 rounded-full">
          Coming Soon
        </span>
      </div>
    </div>
  )
}
