"use client";
import { useEffect, useRef } from "react";
import "./game.css";

export default function Game() {
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const el = frame.current;
    const nav = document.querySelector(".app-nav");
    if (!el || !nav) return;
    const size = () => el.style.setProperty("--nav-h", nav.getBoundingClientRect().height + "px");
    const observer = new ResizeObserver(size);
    size();
    observer.observe(nav);
    return () => observer.disconnect();
  }, []);
  return (
    <iframe ref={frame} title="Wildpack Rivals" className="wildpack-game"
      src="/rivals-game/index.html" allow="fullscreen; clipboard-write; autoplay" allowFullScreen />
  );
}
