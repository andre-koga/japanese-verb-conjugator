import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Formality,
  JLPTLevel,
  VerbCategory,
  Polarity,
  Tense,
  ConjugationForm,
  GameState,
} from "@/lib/types";
import { normalizeAnswer } from "@/lib/utils";
import { conjugate, checkAnswer } from "@/lib/conjugation";
import { essentialTenses, initialState } from "@/lib/config/gameConfig";
import { allVerbs } from "@/lib/jlpt-verbs";
import { tenseOptions } from "@/lib/verbOptions";

function getDrillForms({ selectedTenses, selectedPolarities, selectedFormalities }: GameState) {
  return tenseOptions.filter(({ id }) => selectedTenses.includes(id)).map((option) => {
    const polarities: Polarity[] = option.hasPolarity ? selectedPolarities : ["affirmative"];
    const formalities: Formality[] = option.hasFormality ? selectedFormalities : ["plain"];
    return polarities.flatMap((polarity) => formalities
      .filter((formality) => !option.allowedCombinations || option.allowedCombinations.some(
        (form) => form.polarity === polarity && form.formality === formality,
      ))
      .map((formality): ConjugationForm => ({ tense: option.id, polarity, formality })));
  }).filter((forms) => forms.length > 0);
}

function randomItem<Item>(items: Item[]): Item {
  return items[Math.floor(Math.random() * items.length)];
}

function addResult(result: { correct: number; total: number } | undefined, isCorrect: boolean) {
  return { correct: (result?.correct ?? 0) + Number(isCorrect), total: (result?.total ?? 0) + 1 };
}

const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      // Initial state
      ...initialState,

      // Actions
      setSelectedTenses: (tenses: Tense[]) => {
        // If array is empty, keep at least one tense
        const selectedTenses: Tense[] =
          tenses.length > 0 ? tenses : ["present indicative" as Tense];
        // Also update the current tense if needed
        const currentTense = get().tense;
        if (!tenses.includes(currentTense) && tenses.length > 0) {
          set({ selectedTenses, tense: tenses[0] });
        } else {
          set({ selectedTenses });
        }
      },
      setTense: (tense: Tense) => set({ tense }),

      setSelectedPolarities: (polarities: Polarity[]) => {
        // If array is empty, keep at least one polarity
        const selectedPolarities: Polarity[] =
          polarities.length > 0 ? polarities : ["affirmative" as Polarity];
        // Also update the current polarity if needed
        const currentPolarity = get().polarity;
        if (!polarities.includes(currentPolarity) && polarities.length > 0) {
          set({ selectedPolarities, polarity: polarities[0] });
        } else {
          set({ selectedPolarities });
        }
      },
      setPolarity: (polarity: Polarity) => set({ polarity }),

      setSelectedFormalities: (formalities: Formality[]) => {
        // If array is empty, keep at least one formality
        const selectedFormalities: Formality[] =
          formalities.length > 0 ? formalities : ["plain" as Formality];
        // Also update the current formality if needed
        const currentFormality = get().formality;
        if (!formalities.includes(currentFormality) && formalities.length > 0) {
          set({ selectedFormalities, formality: formalities[0] });
        } else {
          set({ selectedFormalities });
        }
      },
      setFormality: (formality: Formality) => set({ formality }),

      setJLPTLevel: (level: JLPTLevel) => set({ JLPTLevel: level }),
      setEnabledJLPTLevels: (levels: VerbCategory[]) =>
        set((state) => ({
          enabledJLPTLevels: levels,
          ...(state.currentVerb?.JLPTLevel && !levels.includes(state.currentVerb.JLPTLevel)
            ? { currentVerb: null, currentAnswer: "", isCorrect: false, showAnswer: false, answerRevealed: false }
            : {}),
        })),

      setShowOptionsMenu: (show: boolean) => set({ showOptionsMenu: show }),
      toggleOptionsMenu: () =>
        set((state) => ({ showOptionsMenu: !state.showOptionsMenu })),

      setCurrentAnswer: (answer: string) => set({ currentAnswer: answer }),

      isSelectionValid: () => get().enabledJLPTLevels.length > 0 && getDrillForms(get()).length > 0,

      newQuestion: () => {
        const state = get();
        const forms = getDrillForms(state);
        const levels = state.enabledJLPTLevels.filter((level) => allVerbs[level]?.length);
        if (!forms.length || !levels.length) return;

        const levelVerbs = allVerbs[randomItem(levels)];
        const unused = levelVerbs.filter((verb) =>
          !state.recentVerbs.some((recent) => recent.dictionary === verb.dictionary && recent.kana === verb.kana),
        );
        const currentVerb = randomItem(unused.length ? unused : levelVerbs);

        set({
          ...randomItem(randomItem(forms)),
          currentVerb,
          currentAnswer: "",
          showOptionsMenu: false,
          isCorrect: false,
          showAnswer: false,
          answerRevealed: false,
          recentVerbs: [...state.recentVerbs.slice(-9), currentVerb],
        });
      },

      revealAnswer: () => {
        if (get().currentVerb && !get().showAnswer) {
          set({ showAnswer: true, answerRevealed: true, isCorrect: false });
        }
      },

      checkAnswer: (answer) => {
        const { currentVerb, tense, polarity, formality } = get();
        if (!currentVerb || get().showAnswer) return;

        const form: ConjugationForm = { tense, polarity, formality };
        const correctAnswers = conjugate(currentVerb, form);
        const normalizedAnswer = normalizeAnswer(answer);
        const isCorrect = correctAnswers.some((expected) =>
          checkAnswer(normalizeAnswer(expected), normalizedAnswer),
        );

        const option = tenseOptions.find(({ id }) => id === tense);
        set((state) => ({
          isCorrect,
          showAnswer: true,
          answerRevealed: false,
          score: state.score + Number(isCorrect),
          totalQuestions: state.totalQuestions + 1,
          tenseStats: { ...state.tenseStats, [tense]: addResult(state.tenseStats[tense], isCorrect) },
          ...(option?.hasPolarity && {
            polarityStats: { ...state.polarityStats, [polarity]: addResult(state.polarityStats[polarity], isCorrect) },
          }),
          ...(option?.hasFormality && {
            formalityStats: { ...state.formalityStats, [formality]: addResult(state.formalityStats[formality], isCorrect) },
          }),
        }));
      },

      resetGame: () =>
        set({
          score: 0,
          totalQuestions: 0,
          tenseStats: {} as Record<Tense, { correct: number; total: number }>,
          polarityStats: {} as Record<Polarity, { correct: number; total: number }>,
          formalityStats: {} as Record<Formality, { correct: number; total: number }>,
          currentVerb: null,
          isCorrect: false,
          showAnswer: false,
          answerRevealed: false,
          showOptionsMenu: true, // Show options when resetting
          recentVerbs: [], // Clear recent verbs
          currentAnswer: "", // Reset current answer
        }),

      clearStorage: () => {
        // Clear persisted storage
        localStorage.removeItem("game-storage");

        // Reset to initial state
        set(initialState);
      },
    }),
    {
      name: "game-storage",
      version: 1,
      migrate: (saved) => {
        const state = saved as Partial<GameState>;
        // Earlier releases started with a dictionary-form-only selection.
        if (state.selectedTenses?.length === 1 && state.selectedTenses[0] === "present indicative" &&
            state.selectedPolarities?.length === 1 && state.selectedPolarities[0] === "affirmative" &&
            state.selectedFormalities?.length === 1 && state.selectedFormalities[0] === "plain") {
          return { ...state, selectedTenses: essentialTenses, selectedFormalities: initialState.selectedFormalities };
        }
        return state;
      },
    },
  ),
);

export { useGameStore };
