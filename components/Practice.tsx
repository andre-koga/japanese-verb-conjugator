"use client";

import dynamic from "next/dynamic";
import { BookOpenText, ChartNoAxesColumn, Languages, PencilLine } from "lucide-react";
import Sentences from "@/components/Sentences";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { VerbCategory } from "@/lib/types";

const VerbDrills = dynamic(() => import("@/components/VerbDrills"), {
  loading: () => <p role="status" className="practice-panel px-5 py-8 text-muted-foreground">Loading verb drills…</p>,
});
const ConjugationExplanation = dynamic(() => import("@/components/TenseExplanation"));
const ScoreDisplay = dynamic(() => import("@/components/ScoreDisplay"));

const modes = [
  { id: "practice", label: "Verbs", icon: PencilLine },
  { id: "sentences", label: "Sentences", icon: Languages },
  { id: "explanation", label: "Guide", icon: BookOpenText },
  { id: "performance", label: "Progress", icon: ChartNoAxesColumn },
];

export default function Practice({ ai, category }: { ai: boolean; category?: VerbCategory }) {
  return (
    <div className="mx-auto max-w-3xl space-y-5 sm:space-y-7">
      <header>
        <p lang="ja" className="mb-1.5 text-sm font-medium tracking-wide text-primary">動詞形</p>
        <h1 className="study-heading text-[2.5rem] leading-none tracking-tight sm:text-6xl">Japanese verb practice</h1>
      </header>

      <Tabs defaultValue="practice" className="w-full gap-4 sm:gap-5">
        <TabsList aria-label="Practice modes" className="grid h-auto w-full grid-cols-4 gap-1 rounded-xl border bg-muted/70 p-1">
          {modes.map(({ id, label, icon: Icon }) => (
            <TabsTrigger key={id} value={id}
              className="min-h-12 min-w-0 flex-col gap-0.5 rounded-lg px-1 py-1.5 text-xs font-semibold text-muted-foreground data-[state=active]:bg-card data-[state=active]:text-primary sm:flex-row sm:gap-2 sm:text-sm">
              <Icon aria-hidden className="size-4" />
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="practice" forceMount className="data-[state=inactive]:hidden"><VerbDrills category={category} /></TabsContent>
        <TabsContent value="sentences" forceMount className="data-[state=inactive]:hidden"><Sentences ai={ai} /></TabsContent>
        <TabsContent value="explanation"><ConjugationExplanation /></TabsContent>
        <TabsContent value="performance"><ScoreDisplay /></TabsContent>
      </Tabs>
    </div>
  );
}
