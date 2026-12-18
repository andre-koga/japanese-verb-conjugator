import { ChevronDown } from "lucide-react";
import { tenseOptions } from "@/lib/verbOptions";

export default function ConjugationExplanation() {
  return (
    <section className="practice-panel overflow-hidden" aria-labelledby="guide-title">
      <div className="border-b p-4 sm:p-6">
        <h2 id="guide-title" className="study-heading text-3xl">Conjugation guide</h2>
        <p className="mt-2 text-sm text-muted-foreground">Open a form for a quick explanation of when to use it.</p>
      </div>
      <div className="divide-y">
        {tenseOptions.map(({ id, label, description, longDescription }) => (
          <details key={id} className="group">
            <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 px-4 py-2 hover:bg-muted/55 sm:px-6 [&::-webkit-details-marker]:hidden">
              <span className="font-semibold">{label}</span>
              <span className="text-sm text-muted-foreground" lang="ja">{description}</span>
              <ChevronDown aria-hidden className="ml-auto size-4 shrink-0 transition-transform group-open:rotate-180" />
            </summary>
            <p className="max-w-prose px-4 pb-4 text-sm leading-relaxed text-muted-foreground sm:px-6">{longDescription}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
