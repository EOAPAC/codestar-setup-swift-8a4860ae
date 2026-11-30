import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./ea-home.css";
import { EA_HOME_MARKUP } from "./ea-home-markup";
import { initEaHome } from "./ea-home";
import { FinalEntryForm } from "@/components/final-entry-form";

/* Entrepreneur Awards homepage v2. The page markup and motion live in ea-home-markup.ts and ea-home.ts.
   The shared final entry form renders into #ea-entry-form-slot inside the "Enter the Awards" section. */
export default function EaHome() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [formSlot, setFormSlot] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const cleanup = initEaHome(host, EA_HOME_MARKUP);
    setFormSlot(host.querySelector<HTMLElement>("#ea-entry-form-slot"));
    return () => {
      setFormSlot(null);
      cleanup();
    };
  }, []);

  return (
    <>
      <div className="ea-home" ref={hostRef} />
      {formSlot && createPortal(<FinalEntryForm embedded />, formSlot)}
    </>
  );
}
