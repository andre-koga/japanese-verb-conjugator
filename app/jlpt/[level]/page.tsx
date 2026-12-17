import VerbCatalog from "@/components/VerbCatalog";
import { verbCategories } from "@/lib/config/selectorConst";
import { allVerbs } from "@/lib/jlpt-verbs";
import { notFound } from "next/navigation";

export function generateStaticParams() {
  return verbCategories.map(({ id }) => ({ level: id.toLowerCase() }));
}

export default async function JLPTLevelPage({ params }: { params: Promise<{ level: string }> }) {
  const { level } = await params;
  const category = verbCategories.find(({ id }) => id === level.toUpperCase());
  if (!category) notFound();

  return <VerbCatalog key={category.id} category={category} verbs={allVerbs[category.id]} />;
}
