export type VerbType = "godan" | "ichidan" | "irregular";

export type Transitivity = "transitive" | "intransitive" | "both" | "unspecified";

// Create a type for the conjugation form
export interface ConjugationForm {
  tense: Tense;
  polarity: Polarity;
  formality: Formality;
}

type FormKey = `${Tense}-${Polarity}-${Formality}`;

export function getFormKey(form: ConjugationForm): FormKey {
  return `${form.tense}-${form.polarity}-${form.formality}`;
}

export type GodanVowel = "a" | "i" | "u" | "e" | "o" | "te" | "ta";

export type JLPTLevel = "N5" | "N4" | "N3" | "N2" | "N1";

export type VerbCategory = JLPTLevel | "COMMON";

export type VerbCategoryData = {
  id: VerbCategory;
  label: string;
  difficulty:
  | "Beginner"
  | "Basic"
  | "Intermediate"
  | "Pre-Advanced"
  | "Advanced"
  | "Everyday Japanese";
  description: string;
};

export type VerbEnding =
  | "u"
  | "ku"
  | "gu"
  | "su"
  | "tsu"
  | "nu"
  | "bu"
  | "mu"
  | "ru";

export type Polarity = "affirmative" | "negative";

export type Formality = "plain" | "polite";

// Create a discriminated union type for JapaneseVerb
export interface JapaneseVerb {
  dictionary: string;
  kana: string;
  meaning: string;
  type: VerbType;
  transitivity: Transitivity;
  JLPTLevel?: VerbCategory;
  conjugation?: "suru" | "kuru" | "iku" | "u-onbin" | "honorific" | "kureru";
  irregularForms?: Partial<Record<FormKey, [string, string]>>;
}

export interface ConjugationRule {
  transform: (verb: JapaneseVerb) => [string, string];
}

export type Tense =
  | "present indicative"
  | "te form"
  | "presumptive"
  | "imperative"
  | "past indicative"
  | "past presumptive"
  | "present progressive"
  | "past progressive"
  | "conditional ba"
  | "conditional tara"
  | "potential"
  | "causative"
  | "passive";

export interface TenseStats {
  correct: number;
  total: number;
}

export interface GameStateVariables {
  selectedTenses: Tense[];
  tense: Tense;
  selectedPolarities: Polarity[];
  polarity: Polarity;
  selectedFormalities: Formality[];
  formality: Formality;
  JLPTLevel: JLPTLevel;
  enabledJLPTLevels: VerbCategory[];
  showOptionsMenu: boolean;
  currentVerb: JapaneseVerb | null;
  isCorrect: boolean;
  showAnswer: boolean;
  answerRevealed: boolean;
  score: number;
  totalQuestions: number;
  tenseStats: Record<Tense, { correct: number; total: number }>;
  polarityStats: Record<Polarity, { correct: number; total: number }>;
  formalityStats: Record<Formality, { correct: number; total: number }>;
  recentVerbs: JapaneseVerb[];
  currentAnswer: string;
}

export interface GameState extends GameStateVariables {
  // Actions
  setSelectedTenses: (tenses: Tense[]) => void;
  setTense: (tense: Tense) => void;
  setSelectedPolarities: (polarities: Polarity[]) => void;
  setPolarity: (polarity: Polarity) => void;
  setSelectedFormalities: (formalities: Formality[]) => void;
  setFormality: (formality: Formality) => void;
  setJLPTLevel: (level: JLPTLevel) => void;
  setEnabledJLPTLevels: (levels: VerbCategory[]) => void;
  setShowOptionsMenu: (show: boolean) => void; // Set options visibility
  toggleOptionsMenu: () => void; // Toggle options visibility
  newQuestion: () => void;
  checkAnswer: (answer: string) => void;
  revealAnswer: () => void;
  resetGame: () => void;
  clearStorage: () => void; // Clear all storage and reset to defaults
  setCurrentAnswer: (answer: string) => void;
  isSelectionValid: () => boolean; // Check if current selection is valid
}
