import type {
  ConjugationForm,
  ConjugationRule,
  JapaneseVerb,
} from "@/lib/types";
import { addVerbEnding, getVerbStem } from "@/lib/conjugation";

export const imperativeRules: Map<ConjugationForm, ConjugationRule[]> = new Map(
  [
    [
      {
        tense: "imperative",
        polarity: "affirmative",
        formality: "plain",
      },
      [
        {
          transform: (verb: JapaneseVerb) => {
            if (verb.conjugation === "honorific" || verb.conjugation === "kureru") {
              return getVerbStem(verb, "i");
            }
            return verb.type === "ichidan"
              ? addVerbEnding(getVerbStem(verb, "i"), "ろ")
              : getVerbStem(verb, "e");
          },
        },
      ],
    ],
    [
      {
        tense: "imperative",
        polarity: "affirmative",
        formality: "polite",
      },
      [
        {
          transform: (verb: JapaneseVerb) =>
            addVerbEnding(getVerbStem(verb, "te"), "ください"),
        },
      ],
    ],
    [
      {
        tense: "imperative",
        polarity: "negative",
        formality: "plain",
      },
      [
        {
          transform: (verb: JapaneseVerb) =>
            addVerbEnding([verb.dictionary, verb.kana], "な"),
        },
      ],
    ],
    [
      {
        tense: "imperative",
        polarity: "negative",
        formality: "polite",
      },
      [
        {
          transform: (verb: JapaneseVerb) =>
            addVerbEnding(getVerbStem(verb, "a"), "ないでください"),
        },
      ],
    ],
  ],
);
