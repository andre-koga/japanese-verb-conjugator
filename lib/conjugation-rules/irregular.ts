import { getFormKey, type ConjugationForm, type JapaneseVerb } from "@/lib/types";

type IrregularEndings = Record<ReturnType<typeof getFormKey>, [suru: string, kuru: string]>;

const endings: Partial<IrregularEndings> = {
  "present indicative-affirmative-plain": ["する", "くる"],
  "present indicative-affirmative-polite": ["します", "きます"],
  "present indicative-negative-plain": ["しない", "こない"],
  "present indicative-negative-polite": ["しません", "きません"],
  "past indicative-affirmative-plain": ["した", "きた"],
  "past indicative-affirmative-polite": ["しました", "きました"],
  "past indicative-negative-plain": ["しなかった", "こなかった"],
  "past indicative-negative-polite": ["しませんでした", "きませんでした"],
  "te form-affirmative-plain": ["して", "きて"],
  "te form-negative-plain": ["しなくて", "こなくて"],
  "presumptive-affirmative-plain": ["しよう", "こよう"],
  "presumptive-affirmative-polite": ["しましょう", "きましょう"],
  "presumptive-negative-plain": ["しないだろう", "こないだろう"],
  "presumptive-negative-polite": ["しないでしょう", "こないでしょう"],
  "past presumptive-affirmative-plain": ["しただろう", "きただろう"],
  "past presumptive-affirmative-polite": ["したでしょう", "きたでしょう"],
  "past presumptive-negative-plain": ["しなかっただろう", "こなかっただろう"],
  "past presumptive-negative-polite": ["しなかったでしょう", "こなかったでしょう"],
  "present progressive-affirmative-plain": ["している", "きている"],
  "present progressive-affirmative-polite": ["しています", "きています"],
  "present progressive-negative-plain": ["していない", "きていない"],
  "present progressive-negative-polite": ["していません", "きていません"],
  "past progressive-affirmative-plain": ["していた", "きていた"],
  "past progressive-affirmative-polite": ["していました", "きていました"],
  "past progressive-negative-plain": ["していなかった", "きていなかった"],
  "past progressive-negative-polite": ["していませんでした", "きていませんでした"],
  "conditional ba-affirmative-plain": ["すれば", "くれば"],
  "conditional ba-negative-plain": ["しなければ", "こなければ"],
  "conditional tara-affirmative-plain": ["したら", "きたら"],
  "conditional tara-negative-plain": ["しなかったら", "こなかったら"],
  "imperative-affirmative-plain": ["しろ", "こい"],
  "imperative-affirmative-polite": ["してください", "きてください"],
  "imperative-negative-plain": ["するな", "くるな"],
  "imperative-negative-polite": ["しないでください", "こないでください"],
  "potential-affirmative-plain": ["できる", "こられる"],
  "potential-affirmative-polite": ["できます", "こられます"],
  "potential-negative-plain": ["できない", "こられない"],
  "potential-negative-polite": ["できません", "こられません"],
  "passive-affirmative-plain": ["される", "こられる"],
  "passive-affirmative-polite": ["されます", "こられます"],
  "passive-negative-plain": ["されない", "こられない"],
  "passive-negative-polite": ["されません", "こられません"],
  "causative-affirmative-plain": ["させる", "こさせる"],
  "causative-affirmative-polite": ["させます", "こさせます"],
  "causative-negative-plain": ["させない", "こさせない"],
  "causative-negative-polite": ["させません", "こさせません"],
};

export function conjugateIrregular(verb: JapaneseVerb, form: ConjugationForm): [string, string] {
  const isSuru = verb.conjugation === "suru" || verb.dictionary === "する";
  const conditional = form.tense === "conditional ba" || form.tense === "conditional tara";
  const pair = endings[getFormKey(conditional ? { ...form, formality: "plain" } : form)];
  if (!pair) return [verb.dictionary, verb.kana];

  const kanaEnding = pair[isSuru ? 0 : 1];
  const writtenEnding = !isSuru && verb.dictionary.endsWith("来る")
    ? "来" + kanaEnding.slice(1)
    : kanaEnding;

  return [
    verb.dictionary.slice(0, -2) + writtenEnding,
    verb.kana.slice(0, -2) + kanaEnding,
  ];
}
