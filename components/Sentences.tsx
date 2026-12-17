"use client";

import { useState } from "react";
import { toHiragana } from "hepburn";
import { sentences } from "@/lib/sentences";
import { Button } from "@/components/ui/button";

type Grade = { verb: boolean; form: boolean; note: string };
const levels = ["All", "N5", "N4", "N3"];
const kana = (s: string) => s.normalize("NFKC").trim()
  .replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96));
function convert(s: string) {
  const cleaned = kana(s);
  return /^[a-z' -]+$/i.test(cleaned) ? toHiragana(cleaned.toLowerCase()) : cleaned;
}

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
  const input = convert(draft);
  const ok = grade?.verb && grade.form;
  const done = ok || revealed;
  const valid = /^[ぁ-ゖ一-鿿々ー]{1,36}$/.test(input);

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

  if (!item) return (
    <section className="space-y-5 rounded-2xl border p-8 text-center">
      <h2 className="text-2xl font-semibold">Round complete</h2>
      <p>You solved {score} of {order.length} sentences without revealing the answer.</p>
      <Button onClick={() => start(level)}>Shuffle and practice again</Button>
    </section>
  );

  const [before, after] = item.text.split("＿");
  return (
    <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4 text-sm sm:px-7">
        <label>Level
          <select className="ml-2 rounded-lg border bg-background px-3 py-2" disabled={busy}
            value={level} onChange={e => start(e.target.value)}>
            {levels.map(l => <option key={l}>{l}</option>)}
          </select>
        </label>
        <span className="tabular-nums">{index + 1} / {order.length} · {score} solved</span>
      </div>
      <div className="h-1 bg-muted"><div className="h-full bg-primary transition-all" style={{width: ((index + (done ? 1 : 0)) / order.length * 100) + "%"}} /></div>
      <div className="space-y-6 p-5 sm:p-8">
        <div className="text-center">
          <p className="text-sm font-medium text-primary">{item.level} · {item.form}</p>
          <h2 lang="ja" className="my-6 break-words font-serif text-2xl leading-loose sm:text-4xl sm:leading-loose">
            {before}<span className="mx-1 inline-block min-w-20 max-w-full break-all border-b-2 border-primary bg-primary/10 px-2 text-primary">{revealed ? item.answer : valid ? input : "　"}</span>{after}
          </h2>
          <p className="text-muted-foreground">{item.meaning}</p>
        </div>
        <form className="space-y-3" onSubmit={e => {
          e.preventDefault();
          if (done) { reset(); setIndex(n => n + 1); }
          else void check();
        }}>
          {!done && <label className="block text-sm font-medium">Fill in the missing verb
            <input key={id} className="mt-2 w-full rounded-xl border bg-background p-3 text-lg outline-primary"
              autoComplete="off" autoCapitalize="off" spellCheck={false} maxLength={48}
              value={draft} disabled={busy} placeholder="Kanji, kana or romaji"
              onKeyDown={e => { if (e.key === "Enter" && (e.repeat || e.nativeEvent.isComposing || e.keyCode === 229)) e.preventDefault(); }}
              onChange={e => { setDraft(e.target.value); setMiss(false); setGrade(null); setOffline(false); }} />
          </label>}
          <div aria-live="polite" className="text-sm leading-relaxed">
            {!done && draft && !valid && <p>Finish typing a verb in Japanese or romaji.</p>}
            {hint && !done && <p>Dictionary form · <strong lang="ja">{item.verb}</strong></p>}
            {grade && !revealed && <div className="rounded-xl border bg-background p-4">
              <p className="mb-1 font-semibold">Verb {grade.verb ? "✓" : "needs review"} · Form {grade.form ? "✓" : "needs review"}</p>
              {grade.note}
            </div>}
            {miss && !grade && !revealed && <p>{offline && "AI review unavailable. "}This doesn’t match the saved answer. Other verbs may work. Try the hint or reveal the example.</p>}
            {done && <p className="mt-3">Example · <strong lang="ja">{item.answer}（{item.kana}）</strong>{revealed && " — " + item.note}</p>}
          </div>
          <Button className="h-12 w-full rounded-xl" type="submit" disabled={busy || (!done && !valid)}>
            {busy ? "Checking…" : done ? index + 1 === order.length ? "See results" : "Next sentence →" : "Check answer"}
          </Button>
          {!done && <div className="flex justify-between">
            <Button type="button" variant="ghost" disabled={busy} onClick={() => setHint(!hint)}>{hint ? "Hide hint" : "Show hint"}</Button>
            <Button type="button" variant="ghost" disabled={busy} onClick={() => setRevealed(true)}>Reveal answer</Button>
          </div>}
        </form>
        <p className="text-center text-xs text-muted-foreground">{ai ? "Answers outside the saved examples are sent to OpenAI for review." : "Practice uses saved answers. Alternate verbs aren’t graded."} Changing level starts a new round.</p>
      </div>
    </section>
  );
}
