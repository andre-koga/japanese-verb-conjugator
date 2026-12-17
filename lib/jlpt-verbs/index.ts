import type { JapaneseVerb, VerbCategory } from "@/lib/types";
import { N5Verbs } from "./list-n5";
import n5 from "./catalog-n5.json";
import n4 from "./catalog-n4.json";
import n3 from "./catalog-n3.json";
import n2 from "./catalog-n2.json";
import n1 from "./catalog-n1.json";
import common from "./catalog-common.json";

function withCategory(verbs: JapaneseVerb[], category: VerbCategory): JapaneseVerb[] {
  return verbs
    .map((verb) => ({ ...verb, JLPTLevel: category }))
    .sort((a, b) => a.kana.localeCompare(b.kana, "ja"));
}

export const allVerbs: Record<VerbCategory, JapaneseVerb[]> = {
  N5: withCategory([...N5Verbs, ...(n5 as JapaneseVerb[])], "N5"),
  N4: withCategory(n4 as JapaneseVerb[], "N4"),
  N3: withCategory(n3 as JapaneseVerb[], "N3"),
  N2: withCategory(n2 as JapaneseVerb[], "N2"),
  N1: withCategory(n1 as JapaneseVerb[], "N1"),
  COMMON: withCategory(common as JapaneseVerb[], "COMMON"),
};
