"use client";

import { useEffect, useRef } from "react";
import { ArrowRight, Check, Eye, ExternalLink } from "lucide-react";
import { useGameStore } from "@/stores/gameStore";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { conjugate } from "@/lib/conjugation";
import { cn, normalizeAnswer } from "@/lib/utils";

export default function AnswerInput() {
  const inputRef = useRef<HTMLInputElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const { currentVerb, checkAnswer, isCorrect, showAnswer, answerRevealed,
    newQuestion, revealAnswer, currentAnswer, setCurrentAnswer,
    tense, polarity, formality } = useGameStore();

  useEffect(() => {
    if (showAnswer) nextRef.current?.focus({ preventScroll: true });
  }, [showAnswer]);

  if (!currentVerb) return null;

  const normalized = normalizeAnswer(currentAnswer);
  const valid = /^[ぁ-ゖ一-鿿々ー]+$/.test(normalized);
  const correct = showAnswer ? conjugate(currentVerb, { tense, polarity, formality }) : null;

  function next() {
    newQuestion();
    requestAnimationFrame(() => {
      const nextTarget = window.matchMedia("(pointer: fine)").matches
        ? inputRef.current
        : document.getElementById("drill-prompt");
      nextTarget?.focus({ preventScroll: true });
    });
  }

  return (
    <div className="p-4 sm:p-6">
      {correct ? (
        <>
          <div aria-live="polite" className={cn("rounded-xl border p-3 sm:p-4",
            isCorrect ? "border-correct/35 bg-correct/5" : "bg-muted/55")}>
            <p className={cn("text-sm font-semibold", isCorrect ? "text-correct" : "text-primary")}>
              {isCorrect ? "Correct" : answerRevealed ? "Answer revealed" : "Correct answer"}
            </p>
            <p lang="ja" className="study-japanese mt-1 text-2xl font-medium">{correct[0]}</p>
            {correct[1] !== correct[0] && <p lang="ja" className="text-sm text-muted-foreground">{correct[1]}</p>}
            {!isCorrect && !answerRevealed && <p className="mt-2 text-sm text-muted-foreground">Your answer <span lang="ja" className="break-all font-semibold">{currentAnswer}</span></p>}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button ref={nextRef} type="button" className="min-h-12 flex-1 text-base" onClick={next}>
              Next verb <ArrowRight aria-hidden />
            </Button>
            <Button asChild variant="ghost" className="min-h-12">
              <a href={`https://jisho.org/search/${encodeURIComponent(currentVerb.dictionary)}`} target="_blank" rel="noreferrer">
                Jisho <ExternalLink aria-hidden />
              </a>
            </Button>
          </div>
        </>
      ) : (
        <form onSubmit={(event) => {
          event.preventDefault();
          if (valid) checkAnswer(currentAnswer);
        }}>
          <label htmlFor="drill-answer" className="mb-2 block text-sm font-semibold">Your answer</label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input ref={inputRef} id="drill-answer" placeholder="Kanji, kana or romaji"
              autoComplete="off" autoCapitalize="off" spellCheck={false} enterKeyHint="go"
              className="min-h-12 min-w-0 bg-card text-base md:text-base"
              value={currentAnswer} onChange={(event) => setCurrentAnswer(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && (event.nativeEvent.isComposing || event.keyCode === 229 || event.repeat)) event.preventDefault();
              }} />
            <Button type="submit" className="min-h-12 text-base sm:min-w-38" disabled={!valid}>
              <Check aria-hidden /> Check answer
            </Button>
          </div>
          <div className="mt-1 flex min-h-11 flex-wrap items-center justify-between gap-x-2">
            <p className="text-sm text-muted-foreground">
              {currentAnswer && (valid ? (normalized !== currentAnswer ? normalized : "") : "Finish typing in Japanese or romaji.")}
            </p>
            <Button variant="ghost" type="button" className="ml-auto min-h-11 px-2" onClick={revealAnswer}>
              <Eye aria-hidden /> Reveal answer
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
