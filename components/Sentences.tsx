"use client";

import { useEffect, useRef, useState } from "react";
import { verbCategories } from "@/lib/config/selectorConst";
import { normalizeAnswer } from "@/lib/utils";
import { sentences } from "@/lib/sentences";
import { ArrowRight, Eye, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";

type Grade = { verb: boolean; form: boolean; note: string };
const levels = ["All", ...verbCategories.map(({ label }) => label)];

export default function Sentences({ ai }: { ai: boolean }) {
  const [level, setLevel] = useState("All");
  const [order, setOrder] = useState(sentences.map((_, i) => i));
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [draft, setDraft] = useState("");
  const [hint, setHint] = useState(false);
  const [busy, setBusy] = useState(false);
  const [grade, setGrade] = useState<Grade | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [miss, setMiss] = useState(false);
  const [offline, setOffline] = useState(false);
  const id = order[index];
  const item = sentences[id];
  const input = normalizeAnswer(draft);
  const ok = grade?.verb && grade.form;
  const done = ok || revealed;
  const valid = /^[ぁ-ゖ一-鿿々ー]{1,36}$/.test(input);
  const nextButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (done) nextButton.current?.focus({ preventScroll: true });
  }, [done]);

  function reset() {
    setDraft(""); setHint(false); setGrade(null); setRevealed(false);
    setMiss(false); setOffline(false);
  }

  function start(next: string) {
    const ids = sentences.map((_, i) => i).filter(i => next === "All" || sentences[i].level === next);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    reset(); setLevel(next); setOrder(ids); setIndex(0); setScore(0);
  }

  async function check() {
    if (!valid || busy || done) return;
    setBusy(true);
    const exact = input === item.answer || input === item.kana;
    let result: Grade | null = exact ? { verb: true, form: true, note: item.note } : null;
    if (!exact && ai) {
      try {
        const res = await fetch("/api/sentence", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, answer: input }), signal: AbortSignal.timeout(13000),
        });
        if (!res.ok) throw new Error();
        result = await res.json();
      } catch { setOffline(true); }
    }
    setGrade(result);
    if (result?.verb && result.form) setScore(n => n + 1);
    else setMiss(true);
    setBusy(false);
  }

  const progress = Math.min(index + Number(done), order.length);
  const [before, after] = item?.text.split("＿") ?? [];
  return (
    <section className="practice-panel overflow-hidden" aria-labelledby="sentences-heading">
      <div className="flex min-h-15 flex-wrap items-center justify-between gap-2 border-b px-4 py-2 sm:px-6">
        <h2 id="sentences-heading" className="font-semibold">Sentence practice</h2>
        <label className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Level</span>
          <select className="study-select" disabled={busy} value={level} onChange={(event) => start(event.target.value)}>
            {levels.map((label) => <option key={label} value={label}>{label === "All" ? "All levels" : label}</option>)}
          </select>
        </label>
      </div>
      <div className="h-1 bg-muted" role="progressbar" aria-label="Round progress" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={order.length}>
        <div className="h-full bg-primary transition-[width] motion-reduce:transition-none" style={{ width: `${progress * 100 / order.length}%` }} />
      </div>
      {!item ? (
        <div className="space-y-3 p-5 text-center sm:p-8">
          <h3 className="study-heading text-3xl">Round complete</h3>
          <p>You solved {score} of {order.length} sentences.</p>
          <Button className="min-h-11" onClick={() => start(level)}>Start another round</Button>
        </div>
      ) : (
        <>
          <div className="practice-paper border-b px-4 py-5 sm:px-6 sm:py-7">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-semibold text-primary">{item.level} · {item.form}</span>
              <span className="text-muted-foreground tabular-nums">{index + 1} of {order.length} · {score} solved</span>
            </div>
            <h3 lang="ja" className="study-japanese mt-3 text-[1.7rem] leading-[1.65] sm:text-4xl sm:leading-relaxed">
              {before}<span className="mx-0.5 inline-block min-w-12 max-w-full break-all border-b-2 border-primary bg-card px-1.5 text-primary">
                {revealed ? item.answer : valid ? input : "　"}
              </span>{after}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">{item.meaning}</p>
          </div>
          <form className="space-y-3 p-4 sm:p-6" onSubmit={(event) => {
            event.preventDefault();
            if (done) { reset(); setIndex((n) => n + 1); }
            else void check();
          }}>
            {!done && (
              <label className="block text-sm font-semibold">Fill in the missing verb
                <input key={id} className="mt-2 min-h-12 w-full rounded-lg border border-input bg-card px-3 text-base"
                  autoComplete="off" autoCapitalize="off" spellCheck={false} maxLength={48} enterKeyHint="go"
                  value={draft} disabled={busy} placeholder="Kanji, kana or romaji"
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && (event.repeat || event.nativeEvent.isComposing || event.keyCode === 229)) event.preventDefault();
                  }}
                  onChange={(event) => { setDraft(event.target.value); setMiss(false); setGrade(null); setOffline(false); }}
                />
              </label>
            )}
            <div aria-live="polite" className="space-y-2 text-sm leading-relaxed">
              {!done && draft && !valid && <p className="text-muted-foreground">Finish typing in Japanese or romaji.</p>}
              {hint && !done && <p className="rounded-lg bg-muted p-3">Dictionary form <strong lang="ja">{item.verb}</strong></p>}
              {done ? (
                <div className="rounded-xl border bg-muted/55 p-3 sm:p-4">
                  <p className={`font-semibold ${ok ? "text-correct" : "text-primary"}`}>{ok ? "Correct" : "Answer revealed"}</p>
                  <p lang="ja" className="study-japanese my-1 text-2xl font-medium">{item.answer} <span className="text-sm text-muted-foreground">{item.kana}</span></p>
                  <p>{ok ? grade?.note : item.note}</p>
                </div>
              ) : grade ? (
                <div className="rounded-xl border bg-muted/55 p-3">
                  <p className="font-semibold">Verb {grade.verb ? "✓" : "needs review"} · Form {grade.form ? "✓" : "needs review"}</p>
                  <p>{grade.note}</p>
                </div>
              ) : miss && (
                <p className="rounded-lg bg-muted p-3">{offline && "AI review unavailable. "}This doesn’t match the saved answer. Try the hint or reveal the example.</p>
              )}
            </div>
            <Button key={done ? "next" : "check"} ref={done ? nextButton : undefined} className="min-h-12 w-full text-base" type="submit" disabled={busy || (!done && !valid)}>
              {busy ? "Checking…" : done ? (index + 1 === order.length ? "See results" : "Next sentence") : "Check answer"}
              {done && <ArrowRight aria-hidden />}
            </Button>
            {!done && (
              <div className="flex flex-wrap justify-between gap-x-2">
                <Button type="button" variant="ghost" className="min-h-11 px-2" disabled={busy} onClick={() => setHint(!hint)}>
                  <Lightbulb aria-hidden />{hint ? "Hide hint" : "Show hint"}
                </Button>
                <Button type="button" variant="ghost" className="min-h-11 px-2" disabled={busy} onClick={() => setRevealed(true)}>
                  <Eye aria-hidden /> Reveal answer
                </Button>
              </div>
            )}
            {ai && <p className="text-xs leading-relaxed text-muted-foreground">Answers outside the saved examples are sent to OpenAI for review.</p>}
          </form>
        </>
      )}
    </section>
  );
}
