"use client";

import { Button } from "@/components/ui/button";
import VerbDisplay from "@/components/VerbDisplay";
import JLPTLevelSelector from "@/components/JLPTLevelSelector";
import TenseSelector from "@/components/TenseSelector";
import PolaritySelector from "@/components/PolaritySelector";
import FormalitySelector from "@/components/FormalitySelector";
import DictionaryFormAlert from "@/components/DictionaryFormAlert";
import AnswerInput from "@/components/AnswerInput";
import { useGameStore } from "@/stores/gameStore";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export default function VerbDrills() {
  const {
    score,
    totalQuestions,
    newQuestion,
    currentVerb,
    showOptionsMenu,
    toggleOptionsMenu,
    setShowOptionsMenu,
    isSelectionValid,
  } = useGameStore();

  // Determine if practice has content to display
  const hasPracticeContent = currentVerb !== null;

  return (
    <div className="space-y-6 rounded-2xl border bg-card p-4 shadow-sm sm:p-7">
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
    </div>
  );
}
