"use client";

import dynamic from "next/dynamic";
import PageTitle from "@/components/PageTitle";
import Sentences from "@/components/Sentences";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const VerbDrills = dynamic(() => import("@/components/VerbDrills"), {
  loading: () => <p role="status">Loading verb drills…</p>,
});
const ConjugationExplanation = dynamic(() => import("@/components/TenseExplanation"));
const ScoreDisplay = dynamic(() => import("@/components/ScoreDisplay"));

export default function Practice({ ai }: { ai: boolean }) {
  return (
    <div className="space-y-6">
      <PageTitle title="日本語動詞活用練習" subtitle="Conjugation Practice" />

      <Tabs defaultValue="sentences" className="w-full space-y-4">
        <TabsList className="grid h-auto w-full grid-cols-2 gap-1 sm:grid-cols-4 [&_button]:min-h-10 [&_button]:text-xs sm:[&_button]:text-sm">
          <TabsTrigger value="sentences">Sentences</TabsTrigger>
          <TabsTrigger value="practice">Verb drills</TabsTrigger>
          <TabsTrigger value="explanation">Explanation</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="sentences" forceMount className="data-[state=inactive]:hidden">
          <Sentences ai={ai} />
        </TabsContent>
        <TabsContent value="practice">
          <VerbDrills />
        </TabsContent>

        <TabsContent value="explanation">
          <ConjugationExplanation />
        </TabsContent>

        <TabsContent value="performance" className="space-y-8 rounded-lg">
          <ScoreDisplay />
        </TabsContent>
      </Tabs>
    </div>
  );
}
