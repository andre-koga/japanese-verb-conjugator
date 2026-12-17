"use client";

import PageTitle from "@/components/PageTitle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { transitivityLabels, verbTypeLabels } from "@/lib/config/selectorConst";
import type { JapaneseVerb, Transitivity, VerbCategoryData, VerbType } from "@/lib/types";
import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const pageSize = 36;

export default function VerbCatalog({ category, verbs }: { category: VerbCategoryData; verbs: JapaneseVerb[] }) {
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const [verbType, setVerbType] = useState<"all" | VerbType>("all");
  const [transitivity, setTransitivity] = useState<"all" | Transitivity>("all");

  const term = query.trim().toLowerCase();
  const filteredVerbs = verbs.filter((verb) => {
    if (verbType !== "all" && verb.type !== verbType) return false;
    if (transitivity !== "all" && verb.transitivity !== transitivity && verb.transitivity !== "both") {
      return false;
    }
    return !term || [verb.dictionary, verb.kana, verb.meaning].some(
      (text) => text.toLowerCase().includes(term),
    );
  });

  return (
    <div className="min-h-screen space-y-6">
      <PageTitle
        title="日本語動詞活用練習"
        subtitle={category.id === "COMMON" ? "Common Verbs" : `JLPT ${category.label} Verbs`}
      />

      <div className="space-y-3">
        <Input
          aria-label="Search by Japanese or English"
          placeholder="Search by Japanese or English"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setVisibleCount(pageSize);
          }}
        />
        <div className="flex flex-wrap gap-3">
          <Tabs
            value={verbType}
            onValueChange={(value) => {
              setVerbType(value as typeof verbType);
              setVisibleCount(pageSize);
            }}
          >
            <TabsList aria-label="Conjugation type" className="flex">
              <TabsTrigger value="all">All Types</TabsTrigger>
              {Object.entries(verbTypeLabels).map(([type, label]) => (
                <TabsTrigger key={type} value={type}>{label}</TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <Tabs
            value={transitivity}
            onValueChange={(value) => {
              setTransitivity(value as typeof transitivity);
              setVisibleCount(pageSize);
            }}
          >
            <TabsList aria-label="Transitivity" className="flex">
              <TabsTrigger value="all">All Verbs</TabsTrigger>
              <TabsTrigger value="transitive">他動詞</TabsTrigger>
              <TabsTrigger value="intransitive">自動詞</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        <p className="text-muted-foreground text-sm" role="status">
          {filteredVerbs.length
            ? `Showing ${Math.min(visibleCount, filteredVerbs.length)} of ${filteredVerbs.length} matching verbs`
            : "No verbs match these filters."}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredVerbs.slice(0, visibleCount).map((verb) => (
          <Card key={`${verb.dictionary}:${verb.kana}`} className="gap-0 px-1 py-3">
            <CardHeader className="px-2">
              <CardTitle className="flex flex-wrap items-center gap-2">
                <span className="text-xl" lang="ja">{verb.dictionary}</span>
                {verb.kana !== verb.dictionary && (
                  <span className="text-muted-foreground text-base" lang="ja">{verb.kana}</span>
                )}
                <Button asChild variant="ghost" size="sm" className="text-muted-foreground ml-auto">
                  <Link
                    href={`https://jisho.org/search/${encodeURIComponent(verb.dictionary)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Look up ${verb.dictionary} on Jisho`}
                  >
                    <ExternalLink className="mr-2 h-4 w-4" />
                    Jisho
                  </Link>
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2 px-2">
              <p className="text-lg">{verb.meaning}</p>
              <div className="flex gap-2">
                <Badge>{verbTypeLabels[verb.type]}</Badge>
                {verb.transitivity !== "unspecified" && (
                  <Badge>{transitivityLabels[verb.transitivity]}</Badge>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {visibleCount < filteredVerbs.length && (
        <div className="text-center">
          <Button variant="outline" onClick={() => setVisibleCount((count) => count + pageSize)}>
            Show more verbs
          </Button>
        </div>
      )}

      <div className="text-muted-foreground space-y-2 border-t pt-4 text-xs">
        <p>
          {category.id === "COMMON"
            ? "These verbs are marked common in JMdict and fall outside the JLPT reference lists used here."
            : "JLPT vocabulary levels are community estimates."}
        </p>
        <p>
          Verb data adapted from{" "}
          <a className="underline" href="https://github.com/evanclan/OpenJLPT/blob/main/NOTICE.md">OpenJLPT</a>
          {" "}and{" "}
          <a className="underline" href="https://www.edrdg.org/jmdict/j_jmdict.html">JMdict (EDRDG)</a>
          {", under "}
          <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.
        </p>
      </div>
    </div>
  );
}
