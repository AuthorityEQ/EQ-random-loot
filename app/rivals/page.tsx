import type { Metadata } from "next";
import Game from "./Game";

const title = "Wildpack Rivals · Authority Games";
const description = "Raise a pack, pick upgrades in secret and battle a friend over fifteen days.";
export const metadata: Metadata = {
  title, description, openGraph: { title, description }, twitter: { title, description },
};

export default function RivalsPage() {
  return <Game />;
}
