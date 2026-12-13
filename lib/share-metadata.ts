import type { Metadata } from "next";

const lootGoblinImage = {
  url: "https://authoritygames.online/loot-goblin-share.jpg",
  type: "image/jpeg",
  width: 1200,
  height: 630,
  alt: "A grinning green goblin holding a blue diamond and a sack of gold coins.",
};

export function shareMetadata(title: string, description: string) {
  return {
    openGraph: {
      type: "website",
      siteName: "Loot Goblin",
      title,
      description,
      images: [lootGoblinImage],
    },
    // Next.js fills in the image from the page's final Open Graph metadata.
    twitter: { card: "summary_large_image", title, description },
  } satisfies Metadata;
}
