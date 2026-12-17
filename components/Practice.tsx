"use client";

import { Button } from "@/components/ui/button";
import VerbDisplay from "@/components/VerbDisplay";
import PageTitle from "@/components/PageTitle";
import JLPTLevelSelector from "@/components/JLPTLevelSelector";
import TenseSelector from "@/components/TenseSelector";
import PolaritySelector from "@/components/PolaritySelector";
import FormalitySelector from "@/components/FormalitySelector";
import DictionaryFormAlert from "@/components/DictionaryFormAlert";
import AnswerInput from "@/components/AnswerInput";
import ConjugationExplanation from "@/components/TenseExplanation";
import ScoreDisplay from "@/components/ScoreDisplay";
import { useGameStore } from "@/stores/gameStore";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import Sentences from "@/components/Sentences";

export default function Practice({ ai }: { ai: boolean }) {
  const {
    score,
    totalQuestions,
    newQuestion,
    currentVerb,
    showOptionsMenu,
    toggleOptionsMenu,
    setShowOptionsMenu,
    clearStorage,
    isSelectionValid,
  } = useGameStore();

  // Determine if practice has content to display
  const hasPracticeContent = currentVerb !== null;

  const handleClearStorage = () => {
    if (!window.confirm("Reset all scores and practice settings?")) return;
    clearStorage();
    toast.success("All data has been cleared successfully", {
      description: "Settings and practice data have been reset to defaults",
      duration: 3000,
    });
  };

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
        <TabsContent value="practice" className="space-y-6 rounded-2xl border bg-card p-4 shadow-sm sm:p-7">
          <div className="flex items-center justify-between gap-3 border-b pb-3 text-sm">
            <h2 className="font-semibold">{showOptionsMenu ? "Practice settings" : "Conjugate the verb"}</h2>
            <span role="status" className="text-muted-foreground tabular-nums">
              {totalQuestions ? `${score}/${totalQuestions} correct · ${Math.round(score * 100 / totalQuestions)}%` : "No answers yet"}
            </span>
          </div>
          {/* Show options when showOptionsMenu is true */}
          {showOptionsMenu && (
            <>
              <JLPTLevelSelector />
              <TenseSelector />

              <div className="grid gap-4 md:grid-cols-2">
                <PolaritySelector />
                <FormalitySelector />
              </div>

              <DictionaryFormAlert />
            </>
          )}

          {!showOptionsMenu && (
            <>
              <VerbDisplay />
              <AnswerInput />
            </>
          )}

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div>
                  <Button
                    className="w-full rounded"
                    variant="default"
                    onClick={() => {
                      if (!hasPracticeContent) {
                        // Start practice if not already started
                        newQuestion();
                      } else if (showOptionsMenu) {
                        // Hide options and continue practice
                        setShowOptionsMenu(false);
                      } else {
                        // Show options
                        toggleOptionsMenu();
                      }
                    }}
                    disabled={
                      (!hasPracticeContent || showOptionsMenu) &&
                      !isSelectionValid()
                    }
                  >
                    {!hasPracticeContent
                      ? "Start Practice"
                      : showOptionsMenu
                        ? "Continue Practice"
                        : "Practice settings"}
                  </Button>
                </div>
              </TooltipTrigger>
              {!hasPracticeContent && !isSelectionValid() && (
                <TooltipContent>
                  <p>
                    Please select at least one tense other than present
                    indicative, or change the polarity/formality settings.
                  </p>
                </TooltipContent>
              )}
            </Tooltip>
          </TooltipProvider>
        </TabsContent>

        <TabsContent value="explanation">
          <ConjugationExplanation />
        </TabsContent>

        <TabsContent value="performance" className="space-y-8 rounded-lg">
          <ScoreDisplay />
          {/* Footer with reset button */}
          <div className="mt-12 flex flex-col items-center">
            <Button variant="destructive" onClick={handleClearStorage}>
              Clear All Saved Data
            </Button>

            <p className="text-muted-foreground mt-2 text-center text-xs">
              This will reset all settings and scores to default values.
            </p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
