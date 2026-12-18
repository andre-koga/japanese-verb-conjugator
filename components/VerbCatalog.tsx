"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, PencilLine, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { transitivityLabels, verbCategories, verbTypeLabels } from "@/lib/config/selectorConst";
import type { JapaneseVerb, Transitivity, VerbCategoryData, VerbType } from "@/lib/types";
import { cn, normalizeAnswer } from "@/lib/utils";

const pageSize = 36;

export default function VerbCatalog({ category, verbs }: { category: VerbCategoryData; verbs: JapaneseVerb[] }) {
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const [verbType, setVerbType] = useState<"all" | VerbType>("all");
  const [transitivity, setTransitivity] = useState<"all" | Transitivity>("all");
  const term = query.trim().toLowerCase();
  const normalized = normalizeAnswer(term);

  const results = verbs.filter((verb) =>
    (verbType === "all" || verb.type === verbType) &&
    (transitivity === "all" || verb.transitivity === transitivity || verb.transitivity === "both") &&
    (!term || verb.dictionary.includes(term) || verb.kana.includes(normalized) || verb.meaning.toLowerCase().includes(term)),
  );

  function clearFilters() {
    setQuery("");
    setVerbType("all");
    setTransitivity("all");
    setVisibleCount(pageSize);
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p lang="ja" className="mb-1.5 text-sm font-medium text-primary">動詞一覧</p>
          <h1 className="study-heading text-5xl leading-none tracking-tight sm:text-6xl">Verb list</h1>
        </div>
        <Button asChild className="min-h-11">
          <Link href={`/?level=${category.id.toLowerCase()}`}><PencilLine aria-hidden /> Practice {category.label}</Link>
        </Button>
      </header>

      <nav className="grid grid-cols-3 gap-2 sm:grid-cols-6" aria-label="Verb levels">
        {verbCategories.map(({ id, label }) => (
          <Link key={id} href={`/jlpt/${id.toLowerCase()}`} scroll={false} prefetch={false}
            aria-current={category.id === id ? "page" : undefined}
            className={cn("grid min-h-11 place-items-center rounded-lg border px-2 text-sm font-semibold",
              category.id === id ? "border-primary bg-accent text-primary" : "bg-card hover:bg-muted")}>
            {label}
          </Link>
        ))}
      </nav>

      <section className="practice-panel overflow-hidden" aria-label={`${category.label} verbs`}>
        <div className="space-y-3 border-b p-3 sm:p-5">
          <div className="grid items-end gap-3 sm:grid-cols-[minmax(0,2fr)_1fr_1fr]">
            <div className="min-w-0">
              <label htmlFor="verb-search" className="block text-sm font-semibold">Search verbs</label>
              <div className="relative mt-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                <Input id="verb-search" type="text" placeholder="Japanese, romaji or English"
                  className="min-h-11 bg-card pr-12 pl-9 text-base md:text-base"
                  value={query} onChange={(event) => { setQuery(event.target.value); setVisibleCount(pageSize); }} />
                {query && <button type="button" aria-label="Clear search" className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-lg"
                  onClick={() => { setQuery(""); setVisibleCount(pageSize); }}><X aria-hidden className="size-4" /></button>}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:col-span-2 sm:gap-3">
              <label className="block min-w-0 text-sm font-semibold">
                Verb type
                <select className="study-select mt-1 w-full" value={verbType}
                  onChange={(event) => { setVerbType(event.target.value as typeof verbType); setVisibleCount(pageSize); }}>
                  <option value="all">All types</option>
                  <option value="godan">Godan</option><option value="ichidan">Ichidan</option><option value="irregular">Irregular</option>
                </select>
              </label>
              <label className="block min-w-0 text-sm font-semibold">
                Transitivity
                <select className="study-select mt-1 w-full" value={transitivity}
                  onChange={(event) => { setTransitivity(event.target.value as typeof transitivity); setVisibleCount(pageSize); }}>
                  <option value="all">All verbs</option>
                  <option value="transitive">Transitive</option><option value="intransitive">Intransitive</option>
                </select>
              </label>
            </div>
          </div>
          <p role="status" className="text-sm text-muted-foreground">
            {results.length ? `${Math.min(visibleCount, results.length)} of ${results.length.toLocaleString("en-US")} verbs` : "No matching verbs"}
          </p>
        </div>

        {results.length ? (
          <ul className="divide-y">
            {results.slice(0, visibleCount).map((verb) => (
              <li key={`${verb.dictionary}:${verb.kana}`} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 px-3 py-2.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto] sm:px-5">
                <div className="min-w-0">
                  <h2 className="study-japanese text-xl font-semibold" lang="ja">{verb.dictionary}</h2>
                  {verb.kana !== verb.dictionary && <p lang="ja" className="break-words text-sm text-muted-foreground">{verb.kana}</p>}
                </div>
                <div className="col-start-1 row-start-2 min-w-0 sm:col-start-2 sm:row-start-1">
                  <p className="break-words text-sm leading-relaxed">{verb.meaning}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground" lang="ja">
                    {verbTypeLabels[verb.type]}{verb.transitivity !== "unspecified" && ` · ${transitivityLabels[verb.transitivity]}`}
                  </p>
                </div>
                <Button asChild variant="ghost" size="icon" className="row-start-1 col-start-2 size-11 text-muted-foreground sm:col-start-3">
                  <a href={`https://jisho.org/search/${encodeURIComponent(verb.dictionary)}`} target="_blank" rel="noreferrer"
                    aria-label={`Look up ${verb.dictionary} on Jisho`}><ArrowUpRight aria-hidden /></a>
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="space-y-3 p-6 text-center">
            <p className="text-sm text-muted-foreground">Try another spelling or clear the filters.</p>
            <Button variant="outline" className="min-h-11" onClick={clearFilters}>Clear filters</Button>
          </div>
        )}

        {visibleCount < results.length && (
          <div className="border-t p-3 text-center">
            <Button variant="outline" className="min-h-11" onClick={() => setVisibleCount((count) => count + pageSize)}>Show more verbs</Button>
          </div>
        )}
      </section>
      <div className="space-y-2 text-xs leading-relaxed text-muted-foreground">
        <p>{category.id === "COMMON" ? "These verbs are marked common in JMdict and fall outside the JLPT reference lists used here." : "JLPT vocabulary levels are community estimates."}</p>
        <p>
          Verb data adapted from <a className="underline" href="https://github.com/evanclan/OpenJLPT/blob/main/NOTICE.md">OpenJLPT</a>
          {" "}and <a className="underline" href="https://www.edrdg.org/jmdict/j_jmdict.html">JMdict (EDRDG)</a>,
          {" under "}<a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.
        </p>
      </div>
    </div>
  );
}
