import { useState } from "react";
import { Layers } from "lucide-react";
import { useGameStore } from "@/stores/gameStore";
import { verbCategories } from "@/lib/config/selectorConst";
import { cn } from "@/lib/utils";

export default function JLPTLevelSelector() {
  const { enabledJLPTLevels, setEnabledJLPTLevels } = useGameStore();
  const [mix, setMix] = useState<boolean | null>(null);
  const mixing = mix ?? (enabledJLPTLevels.length > 1);

  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">Vocabulary level</legend>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="font-semibold">Vocabulary level</span>
        <button type="button" aria-pressed={mixing}
          className={cn("inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm",
            mixing ? "bg-accent font-semibold text-primary" : "text-muted-foreground hover:bg-muted")}
          onClick={() => {
            if (mixing && enabledJLPTLevels.length > 1) setEnabledJLPTLevels(enabledJLPTLevels.slice(0, 1));
            setMix(!mixing);
          }}
        >
          <Layers aria-hidden className="size-4" /> Mix levels
        </button>
      </div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {verbCategories.map(({ id, label }) => {
          const selected = enabledJLPTLevels.includes(id);
          return (
            <button key={id} type="button" aria-pressed={selected}
              className={cn("min-h-11 rounded-lg border px-1.5 text-sm font-semibold",
                selected ? "border-primary bg-accent text-primary" : "bg-card hover:bg-muted")}
              onClick={() => {
                if (!mixing) setEnabledJLPTLevels([id]);
                else if (!selected) setEnabledJLPTLevels([...enabledJLPTLevels, id]);
                else if (enabledJLPTLevels.length > 1) setEnabledJLPTLevels(enabledJLPTLevels.filter((level) => level !== id));
              }}
            >{label}</button>
          );
        })}
      </div>
    </fieldset>
  );
}
