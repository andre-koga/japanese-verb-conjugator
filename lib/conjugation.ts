import type {
  JapaneseVerb,
  GodanVowel,
  ConjugationForm,
} from "@/lib/types";
import { conjugateIrregular } from "@/lib/conjugation-rules/irregular";
import { allRules } from "@/lib/conjugation-rules";
import { allVerbs } from "@/lib/jlpt-verbs";
import { useGameStore } from "@/stores/gameStore";
import { getFormKey } from "@/lib/types";
import { getKanaForVowel, getTeTaKana } from "@/lib/kana-mappings";

export function getVerbStem(
  verb: JapaneseVerb,
  godanVowel: GodanVowel,
): [string, string] {
  const base: [string, string] = [verb.dictionary.slice(0, -1), verb.kana.slice(0, -1)];

  if (verb.type === "ichidan") {
    if (godanVowel === "te") return addVerbEnding(base, "て");
    if (godanVowel === "ta") return addVerbEnding(base, "た");
    return base;
  }

  if (verb.type === "godan") {
    const lastChar = verb.kana.slice(-1);
    if (godanVowel === "te" || godanVowel === "ta") {
      const isTe = godanVowel === "te";
      if (verb.conjugation === "iku" || verb.dictionary === "行く") {
        return addVerbEnding(base, isTe ? "って" : "った");
      }
      if (verb.conjugation === "u-onbin") {
        return addVerbEnding(base, isTe ? "うて" : "うた");
      }
      return addVerbEnding(base, getTeTaKana(lastChar, isTe));
    }
    if (godanVowel === "i" && verb.conjugation === "honorific") {
      return addVerbEnding(base, "い");
    }
    return addVerbEnding(base, getKanaForVowel(lastChar, godanVowel));
  }

  return [verb.dictionary, verb.kana];
}

export function addVerbEnding(
  verbStems: [string, string],
  ending: string,
): [string, string] {
  return [verbStems[0] + ending, verbStems[1] + ending];
}

export function checkAnswer(expected: string, actual: string): boolean {
  // Normalize both strings for comparison
  const normalizedExpected = expected.trim().replace(/\s+/g, "");
  const normalizedActual = actual.trim().replace(/\s+/g, "");

  // Exact match
  return normalizedExpected === normalizedActual;
}

export function conjugate(
  verb: JapaneseVerb,
  form: ConjugationForm,
): [string, string] {
  if (verb.type === "irregular") return conjugateIrregular(verb, form);

  const override = verb.irregularForms?.[getFormKey(form)];
  if (override) return override;

  // Get the rules for this form
  const formKey = getFormKey(form);
  const rules = allRules.get(formKey);
  if (!rules) {
    console.log("No rules found for", verb.dictionary, formKey);
    return [verb.dictionary, verb.kana]; // Default to dictionary form if no rules found
  }

  // Apply the first rule
  return rules[0].transform(verb);
}

export function findVerb(dictionary: string): JapaneseVerb | undefined {
  // Get the currently selected levels from the store
  const selectedLevels = useGameStore.getState().enabledJLPTLevels;

  // Search through all selected levels
  for (const level of selectedLevels) {
    const verb = allVerbs[level].find(
      (v: JapaneseVerb) => v.dictionary === dictionary,
    );
    if (verb) return verb;
  }
  return undefined;
}

export function getAllVerbs(): JapaneseVerb[] {
  const allSelectedVerbs: JapaneseVerb[] = [];
  const selectedLevels = useGameStore.getState().enabledJLPTLevels;
  for (const level of selectedLevels) {
    allSelectedVerbs.push(...allVerbs[level]);
  }
  return allSelectedVerbs;
}
