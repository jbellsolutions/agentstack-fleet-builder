import { IntakeConsole } from "@/components/intake-console";
import { getFleetCatalog } from "@/lib/catalog";

export default function Home() {
  const featuredFleets = getFleetCatalog().filter((fleet) => fleet.featured);

  return (
    <main className="paper-grid min-h-screen px-6 py-8 text-slate-900 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 pb-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <section>
            <p className="text-xs uppercase tracking-[0.4em] text-[var(--accent)]">AgentStack Fleet Builder</p>
            <h1 className="mt-4 max-w-4xl text-5xl font-semibold leading-[1.05] lg:text-7xl">
              Looking for some agents? This is what we do. Agents at your service.
            </h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-700">
              Describe what you want to automate, and this intake flow will recommend the right fleet,
              show you the repos involved, and let you choose between the standard build and the reinforced Codex AGI version with self-learning and self-healing.
            </p>
          </section>

          <section className="rounded-[2rem] border border-[var(--line)] bg-white p-8 soft-shadow">
            <p className="text-xs uppercase tracking-[0.3em] text-[var(--accent)]">How it works</p>
            <ol className="mt-5 space-y-5 text-sm leading-7 text-slate-700">
              <li>Tell us what you want to build, automate, or grow.</li>
              <li>Get an outcome-first fleet recommendation and choose the standard or reinforced Codex AGI rollout.</li>
              <li>Leave your name and email at the end if you want the plan, transcript, and follow-up resources sent to you.</li>
            </ol>
          </section>
        </div>

        <IntakeConsole featuredFleets={featuredFleets} />
      </div>
    </main>
  );
}
