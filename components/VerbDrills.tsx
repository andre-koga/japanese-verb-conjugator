"use client";

import { useEffect } from "react";
import { ArrowRight, ChevronDown, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import VerbDisplay from "@/components/VerbDisplay";
import JLPTLevelSelector from "@/components/JLPTLevelSelector";
import AnswerInput from "@/components/AnswerInput";
import { essentialTenses } from "@/lib/config/gameConfig";
import { tenseOptions, polarityOptions, formalityOptions } from "@/lib/verbOptions";
import type { VerbCategory } from "@/lib/types";
import { useGameStore } from "@/stores/gameStore";

export default function VerbDrills({ category }: { category?: VerbCategory }) {
  const {
    score, totalQuestions, newQuestion, currentVerb, showOptionsMenu, setShowOptionsMenu,
    setEnabledJLPTLevels, isSelectionValid, selectedTenses, selectedPolarities,
    selectedFormalities, setSelectedTenses, setSelectedPolarities, setSelectedFormalities,
  } = useGameStore();

  useEffect(() => {
    if (!category) return;
    setEnabledJLPTLevels([category]);
    setShowOptionsMenu(true);
  }, [category, setEnabledJLPTLevels, setShowOptionsMenu]);

  const editing = showOptionsMenu || !currentVerb;
  const valid = isSelectionValid();

  useEffect(() => {
    if (!editing) document.getElementById("drill-prompt")?.focus({ preventScroll: true });
  }, [editing]);
  const essentials = selectedTenses.length === essentialTenses.length &&
    essentialTenses.every((tense) => selectedTenses.includes(tense)) &&
    selectedFormalities.length === 2 && selectedPolarities.length === 1 &&
    selectedPolarities.includes("affirmative");
  const allForms = selectedTenses.length === tenseOptions.length &&
    selectedFormalities.length === 2 && selectedPolarities.length === 2;

  function selectPreset(all: boolean) {
    setSelectedTenses(all ? tenseOptions.map(({ id }) => id) : essentialTenses);
    setSelectedPolarities(all ? ["affirmative", "negative"] : ["affirmative"]);
    setSelectedFormalities(["plain", "polite"]);
  }

  return (
    <section className="practice-panel overflow-hidden" aria-labelledby="drills-heading">
      <div className="flex min-h-15 flex-wrap items-center justify-between gap-x-3 border-b px-4 py-2 sm:px-6">
        <h2 id="drills-heading" className="font-semibold">Verb drills</h2>
        <div className="flex items-center gap-2 sm:gap-3">
          <span className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
            {totalQuestions ? `${score}/${totalQuestions} correct` : "No answers yet"}
          </span>
          {!editing && (
            <Button type="button" variant="ghost" className="min-h-11 px-2" onClick={() => setShowOptionsMenu(true)}>
              <SlidersHorizontal aria-hidden /> Settings
            </Button>
          )}
        </div>
      </div>

      {editing ? (
        <div className="space-y-4 p-4 sm:space-y-5 sm:p-6">
          <JLPTLevelSelector key={category} />
          <fieldset className="space-y-2">
            <legend className="mb-1 font-semibold">Forms</legend>
            <div className="grid grid-cols-2 gap-2">
              {[
                { all: false, label: "Essentials", description: "Present, past, te-form", active: essentials },
                { all: true, label: "All forms", description: `Mix all ${tenseOptions.length} forms`, active: allForms },
              ].map(({ all, label, description, active }) => (
                <button key={label} aria-pressed={active} type="button" onClick={() => selectPreset(all)}
                  className={`rounded-xl border p-3 text-left text-sm hover:bg-muted ${active ? "border-primary bg-accent" : "bg-card"}`}>
                  <span className={`block font-semibold ${active ? "text-primary" : ""}`}>{label}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">{description}</span>
                </button>
              ))}
            </div>
          </fieldset>
          <details className="group rounded-xl border">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 px-3 text-sm font-semibold [&::-webkit-details-marker]:hidden">
              <span>Customize forms</span><ChevronDown aria-hidden className="size-4 transition-transform group-open:rotate-180" />
            </summary>
            <div className="space-y-4 border-t p-3 sm:p-4">
              <FormOptions label="Forms" options={tenseOptions} selected={selectedTenses} onChange={setSelectedTenses} />
              <div className="grid gap-4 sm:grid-cols-2">
                <FormOptions label="Affirmative or negative" options={polarityOptions} selected={selectedPolarities} onChange={setSelectedPolarities} />
                <FormOptions label="Plain or polite" options={formalityOptions} selected={selectedFormalities} onChange={setSelectedFormalities} />
              </div>
            </div>
          </details>
          {!valid && <p className="text-sm text-primary">Choose Essentials or select another form. The plain affirmative present is already shown in the prompt.</p>}
          <Button type="button" className="min-h-12 w-full text-base sm:w-auto sm:min-w-44" disabled={!valid} onClick={newQuestion}>
            {currentVerb ? "Continue drills" : "Start drills"} <ArrowRight aria-hidden />
          </Button>
        </div>
      ) : (
        <><VerbDisplay /><AnswerInput /></>
      )}
    </section>
  );
}

function FormOptions<Value extends string>({ label, options, selected, onChange }: {
  label: string;
  options: Array<{ id: Value; label: string; description: string }>;
  selected: Value[];
  onChange: (values: Value[]) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm font-semibold">{label}</legend>
      <div className="grid gap-1 sm:grid-cols-2">
        {options.map(({ id, label, description }) => {
          const checked = selected.includes(id);
          return (
            <label key={id} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md border px-2 py-1 text-sm hover:bg-muted">
              <input type="checkbox" className="size-4 shrink-0 accent-primary"
                checked={checked} disabled={checked && selected.length === 1}
                onChange={() => onChange(checked ? selected.filter((value) => value !== id) : [...selected, id])} />
              <span>{label} <span lang="ja" className="text-xs text-muted-foreground">{description}</span></span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
