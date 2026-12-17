import { toHiragana } from "hepburn";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { VerbCategory } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const JLPTColor = (level: VerbCategory) => {
  if (level === "N5") return "!bg-n5";
  if (level === "N4") return "!bg-n4";
  if (level === "N3") return "!bg-n3";
  if (level === "N2") return "!bg-n2";
  if (level === "N1") return "!bg-n1";
  return "!bg-common";
};

export function normalizeAnswer(answer: string): string {
  const cleaned = answer.normalize("NFKC").trim().replace(/[ァ-ヶ]/g, (kana) =>
    String.fromCharCode(kana.charCodeAt(0) - 96),
  );
  return /^[a-z' -]+$/i.test(cleaned) ? toHiragana(cleaned.toLowerCase()) : cleaned;
}
