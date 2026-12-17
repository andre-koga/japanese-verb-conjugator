"use client";

import { useRef, useEffect } from "react";
import { useGameStore } from "@/stores/gameStore";
import { Input } from "@/components/ui/input";
import { toHiragana } from "hepburn";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export default function AnswerInput() {
  const inputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const {
    currentVerb,
    checkAnswer,
    isCorrect,
    showAnswer,
    newQuestion,
    currentAnswer,
    setCurrentAnswer,
  } = useGameStore();

  useEffect(() => {
    if (isCorrect || showAnswer) buttonRef.current?.focus();
    else inputRef.current?.focus();
  }, [currentVerb, isCorrect, showAnswer]);

  const handleSubmit = () => {
    if (!isCorrect && !showAnswer && currentAnswer.trim()) {
      checkAnswer(currentAnswer.trim());
    } else if (isCorrect || showAnswer) {
      newQuestion();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCurrentAnswer(value);
  };

  if (!currentVerb) return null;

  const hiraganaValue = toHiragana(currentAnswer.trim());
  const hasNonHiragana = /[^ぁ-んー]/.test(hiraganaValue);
  const canSubmit = !hasNonHiragana && currentAnswer.trim();

  return (
    <div className="mb-6">
      <div className="flex flex-col gap-1">
        <div className="flex gap-2">
          <Input
            ref={inputRef}
            type="text"
            className={cn(
              "min-w-0 flex-1 rounded-md border p-2 text-center text-lg",
              showAnswer && (isCorrect ? "border-correct" : "border-incorrect"),
            )}
            aria-label="Your answer in romaji or hiragana"
            placeholder="Romaji or hiragana"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            value={currentAnswer}
            onChange={handleInputChange}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing || e.keyCode === 229 || e.repeat) return;
              if (e.key === "Enter" && canSubmit) {
                e.preventDefault();
                handleSubmit();
              }
            }}
            disabled={isCorrect || showAnswer}
          />
          <Button
            ref={buttonRef}
            onClick={handleSubmit}
            onKeyDown={(e) => {
              if (e.repeat && e.key === "Enter") e.preventDefault();
            }}
            disabled={!canSubmit && !isCorrect && !showAnswer}
            className={cn(
              "focus:!border-foreground/60 border-2 border-transparent px-3 sm:px-6",
              isCorrect && "bg-correct hover:bg-correct/80",
              !isCorrect && showAnswer && "bg-incorrect hover:bg-incorrect/80",
            )}
            
          >
            {showAnswer || isCorrect ? "Next" : "Check"}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
        {hiraganaValue && !isCorrect && !showAnswer && (
          <p className="text-muted-foreground mt-2 text-center text-sm">
            {hasNonHiragana ? "Finish typing in romaji or hiragana" : hiraganaValue}
          </p>
        )}
      </div>
    </div>
  );
}
