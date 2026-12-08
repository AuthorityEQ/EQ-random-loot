import type { ReactNode } from "react";
import ViewSwitch from "./ViewSwitch";

export default function WowForeverLayout({ children }: { children: ReactNode }) {
  return <>
    <ViewSwitch />
    {children}
  </>;
}
