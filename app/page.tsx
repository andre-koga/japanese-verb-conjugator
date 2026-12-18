import Practice from "@/components/Practice";
import { verbCategories } from "@/lib/config/selectorConst";

export default async function Home({ searchParams }: { searchParams: Promise<{ level?: string | string[] }> }) {
  const { level } = await searchParams;
  const category = typeof level === "string"
    ? verbCategories.find(({ id }) => id.toLowerCase() === level.toLowerCase())?.id
    : undefined;

  return <Practice key={category ?? "practice"} category={category}
    ai={Boolean(process.env.LUNA_OPENAI_API_KEY || process.env.OPENAI_API_KEY)} />;
}
