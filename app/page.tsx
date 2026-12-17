import Practice from "@/components/Practice";

export default function Home() {
  return <Practice ai={Boolean(process.env.LUNA_OPENAI_API_KEY || process.env.OPENAI_API_KEY)} />;
}
