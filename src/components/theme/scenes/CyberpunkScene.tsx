"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const World = dynamic(() => import("../effects/cyberpunk/World"), { ssr: false });

export default function CyberpunkScene() {
  const path = usePathname();
  const [mode, setMode] = useState<"off" | "still" | "live">("off");
  useEffect(() => {
    const root = document.documentElement;
    let supported: boolean | undefined;
    const sync = () => {
      if (root.hasAttribute("data-low-data")) return setMode("off");
      if (supported === undefined) {
        const gl = document.createElement("canvas").getContext("webgl2");
        supported = !!gl;
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
      }
      setMode(!supported ? "off" : root.hasAttribute("data-reduce-motion") ? "still" : "live");
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributeFilter: ["data-low-data", "data-reduce-motion"] });
    return () => observer.disconnect();
  }, []);
  if (mode === "off") return null;
  return (
    <div
      className="absolute inset-0"
      data-night-city
    >
      <World
        path={path}
        frozen={mode === "still"}
      />
      <div
        style={{ opacity: "var(--city-scrim, 1)" }}
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(4,7,15,.64),rgba(4,7,15,.36)_60%,rgba(4,7,15,.14))]"
      />
    </div>
  );
}
