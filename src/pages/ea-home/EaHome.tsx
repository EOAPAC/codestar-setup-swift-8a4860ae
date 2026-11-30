import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./ea-home.css";
import { EA_HOME_MARKUP } from "./ea-home-markup";
import { initEaHome } from "./ea-home";
// LOVABLE: import the site's existing multi-step entry form component here, for example:
import { EntrySteps } from "@/components/entry-steps";

/* Entrepreneur Awards homepage. The page markup and motion live in ea-home-markup.ts and ea-home.ts.
   The site's real entry form is rendered into #ea-entry-form-slot inside the "Enter the Awards" section. */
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
      {formSlot && createPortal(<EntrySteps variant="ea" />, formSlot)}
    </>
  );
}

