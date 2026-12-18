import { useGameStore } from "@/stores/gameStore";
import { verbCategories, verbTypeLabels } from "@/lib/config/selectorConst";
import { tenseOptions } from "@/lib/verbOptions";

export default function VerbDisplay() {
  const { currentVerb, tense, polarity, formality } = useGameStore();
  if (!currentVerb) return null;

  const form = tenseOptions.find(({ id }) => id === tense);
  const level = verbCategories.find(({ id }) => id === currentVerb.JLPTLevel)?.label;
  const modifiers = [
    form?.hasFormality && (formality === "plain" ? "Plain" : "Polite"),
    form?.hasPolarity && (polarity === "negative" ? "negative" : "affirmative"),
  ].filter(Boolean).join(" ");

  return (
    <div className="practice-paper border-b px-4 py-5 text-center sm:px-7 sm:py-7">
      <div className="mb-4 flex flex-wrap justify-center gap-2">
        {level && <span className="rounded-md border border-primary/25 bg-card px-2 py-0.5 text-xs font-semibold text-primary">{level}</span>}
        <span className="rounded-md border bg-card px-2 py-0.5 text-xs text-muted-foreground" lang="ja">{verbTypeLabels[currentVerb.type]}</span>
      </div>
      {currentVerb.kana !== currentVerb.dictionary && <p className="text-sm text-muted-foreground" lang="ja">{currentVerb.kana}</p>}
      <h3 id="drill-prompt" tabIndex={-1} lang="ja" className="study-japanese my-1 outline-none text-[2.35rem] leading-tight font-medium sm:text-5xl">{currentVerb.dictionary}</h3>
      <p className="mx-auto max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">{currentVerb.meaning}</p>
      <div className="mx-auto mt-5 flex w-fit flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-xl border bg-card px-3 py-2">
        <span className="text-sm">Conjugate to</span>
        <strong className="text-sm font-semibold text-primary">{form?.label ?? tense}</strong>
        {modifiers && <span className="text-sm text-muted-foreground">· {modifiers}</span>}
      </div>
    </div>
  );
}
