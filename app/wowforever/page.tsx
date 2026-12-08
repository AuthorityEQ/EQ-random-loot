import { redirect } from "next/navigation";

export default async function WowForeverPage({ searchParams }: { searchParams: Promise<{ creator?: string | string[] }> }) {
  const { creator } = await searchParams;
  if (typeof creator === "string" && creator.trim()) {
    redirect("/wowforever/runs?" + new URLSearchParams({ creator }));
  }
  redirect("/wowforever/videos");
}
