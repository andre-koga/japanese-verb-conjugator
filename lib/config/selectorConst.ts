import type { VerbCategoryData } from "../types";

export const verbCategories: readonly VerbCategoryData[] = [
  {
    id: "N5",
    label: "N5",
    difficulty: "Beginner",
    description:
      "Basic Japanese knowledge, understanding simple conversations and text",
  },
  {
    id: "N4",
    label: "N4",
    difficulty: "Basic",
    description: "Basic everyday conversations, simple reading comprehension",
  },
  {
    id: "N3",
    label: "N3",
    difficulty: "Intermediate",
    description:
      "Understanding of everyday Japanese, reading newspapers and magazines with basic vocabulary",
  },
  {
    id: "N2",
    label: "N2",
    difficulty: "Pre-Advanced",
    description:
      "Able to understand most Japanese used in everyday situations and in a variety of circumstances",
  },
  {
    id: "N1",
    label: "N1",
    difficulty: "Advanced",
    description:
      "Comprehensive understanding of Japanese in a wide range of situations",
  },
  {
    id: "COMMON",
    label: "Common",
    difficulty: "Everyday Japanese",
    description: "Commonly used verbs outside the JLPT reference lists used here",
  },
] as const;

export const verbTypeLabels = {
  godan: "五段",
  ichidan: "一段",
  irregular: "不規則",
};

export const transitivityLabels = {
  transitive: "他動詞",
  intransitive: "自動詞",
  both: "自・他動詞",
  unspecified: "—",
};
