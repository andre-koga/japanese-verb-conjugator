import type {
  ConjugationForm,
  ConjugationRule,
  JapaneseVerb,
} from "@/lib/types";
import { addVerbEnding, getVerbStem } from "@/lib/conjugation";

export const conditionalRules: Map<ConjugationForm, ConjugationRule[]> =
  new Map([
    // BA FORM
    [
      {
        tense: "conditional ba",
        polarity: "affirmative",
        formality: "plain",
      },
      [
        {
          transform: (verb: JapaneseVerb) =>
            addVerbEnding(getVerbStem(verb, "e"), verb.type === "ichidan" ? "れば" : "ば"),
        },
      ],
    ],
    [
      {
        tense: "conditional ba",
        polarity: "affirmative",
        formality: "polite",
      },
      [
        {
          transform: (verb: JapaneseVerb) =>
            addVerbEnding(getVerbStem(verb, "e"), verb.type === "ichidan" ? "れば" : "ば"),
        },
      ],
    ],
    [
      {
        tense: "conditional ba",
        polarity: "negative",
        formality: "plain",
      },
      [
        {
          transform: (verb: JapaneseVerb) =>
            addVerbEnding(getVerbStem(verb, "a"), "なければ"),
        },
      ],
    ],
    [
      {
        tense: "conditional ba",
        polarity: "negative",
        formality: "polite",
      },
      [
        {
          transform: (verb: JapaneseVerb) =>
            addVerbEnding(getVerbStem(verb, "a"), "なければ"),
        },
      ],
    ],

    // TARA FORM
    [
      {
        tense: "conditional tara",
        polarity: "affirmative",
        formality: "plain",
      },
      [
        {
          transform: (verb: JapaneseVerb) =>
            addVerbEnding(getVerbStem(verb, "ta"), "ら"),
        },
      ],
    ],
    [
      {
        tense: "conditional tara",
        polarity: "affirmative",
        formality: "polite",
      },
      [
        {
          transform: (verb: JapaneseVerb) =>
            addVerbEnding(getVerbStem(verb, "ta"), "ら"),
        },
      ],
    ],
    [
      {
        tense: "conditional tara",
        polarity: "negative",
        formality: "plain",
      },
      [
        {
          transform: (verb: JapaneseVerb) =>
            addVerbEnding(getVerbStem(verb, "a"), "なかったら"),
        },
      ],
    ],
    [
      {
        tense: "conditional tara",
        polarity: "negative",
        formality: "polite",
      },
      [
        {
          transform: (verb: JapaneseVerb) =>
            addVerbEnding(getVerbStem(verb, "a"), "なかったら"),
        },
      ],
    ],
  ]);
