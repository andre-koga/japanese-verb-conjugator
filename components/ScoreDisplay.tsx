import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGameStore } from "@/stores/gameStore";
import { tenseOptions, polarityOptions, formalityOptions } from "@/lib/verbOptions";
import type { TenseStats } from "@/lib/types";

function Breakdown({ rows }: { rows: Array<{ label: string; stats?: TenseStats }> }) {
  const attempted = rows.filter((row) => row.stats?.total);
  if (!attempted.length) return <p className="py-4 text-sm text-muted-foreground">No scored answers in this view yet.</p>;

  return <ul className="divide-y">
    {attempted.map(({ label, stats }) => {
      if (!stats) return null;
      const percentage = Math.round(stats.correct * 100 / stats.total);
      return (
        <li key={label} className="space-y-2 py-3">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
            <span className="font-semibold">{label}</span>
            <span className="text-muted-foreground tabular-nums">{stats.correct}/{stats.total} · {percentage}%</span>
          </div>
          <div aria-hidden className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary" style={{ width: `${percentage}%` }} />
          </div>
        </li>
      );
    })}
  </ul>;
}

export default function ScoreDisplay() {
  const { score, totalQuestions, tenseStats, polarityStats, formalityStats, clearStorage } = useGameStore();
  const groups = [
    { id: "form", label: "By form", rows: tenseOptions.map(({ id, label }) => ({ label, stats: tenseStats[id] })) },
    { id: "polarity", label: "By polarity", rows: polarityOptions.map(({ id, label }) => ({ label, stats: polarityStats[id] })) },
    { id: "formality", label: "By formality", rows: formalityOptions.map(({ id, label }) => ({ label, stats: formalityStats[id] })) },
  ];

  return (
    <section className="practice-panel overflow-hidden" aria-labelledby="progress-heading">
      <div className="practice-paper border-b p-4 sm:p-6">
        <h2 id="progress-heading" className="study-heading text-3xl">Verb drill progress</h2>
        <dl className="mt-4 grid grid-cols-3 gap-2">
          {[
            { label: "Answered", value: totalQuestions },
            { label: "Correct", value: score },
            { label: "Accuracy", value: totalQuestions ? `${Math.round(score * 100 / totalQuestions)}%` : "—" },
          ].map(({ label, value }) => (
            <div key={label} className="min-w-0 rounded-lg border bg-card p-2.5 sm:p-3">
              <dt className="text-xs text-muted-foreground sm:text-sm">{label}</dt>
              <dd className="text-xl font-semibold tabular-nums sm:text-2xl">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="p-4 sm:p-6">
        {totalQuestions ? (
          <Tabs defaultValue="form">
            <TabsList aria-label="Progress breakdown" className="grid h-auto w-full grid-cols-3">
              {groups.map(({ id, label }) => <TabsTrigger key={id} value={id} className="min-h-11 px-1 text-xs sm:text-sm">{label}</TabsTrigger>)}
            </TabsList>
            {groups.map(({ id, rows }) => <TabsContent key={id} value={id}><Breakdown rows={rows} /></TabsContent>)}
          </Tabs>
        ) : <p className="text-sm text-muted-foreground">Check an answer in Verb drills to start tracking progress.</p>}
        <Button variant="ghost" className="mt-4 min-h-11 text-primary" onClick={() => {
          if (!window.confirm("Reset verb drill scores and practice settings?")) return;
          clearStorage();
          toast.success("Verb drill scores and settings reset.");
        }}>Reset scores and settings</Button>
      </div>
    </section>
  );
}
