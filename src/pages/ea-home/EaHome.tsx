import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./ea-home.css";
import { EA_HOME_MARKUP } from "./ea-home-markup";
import { initEaHome } from "./ea-home";

/* Entrepreneur Awards homepage v2. The page markup and motion live in ea-home-markup.ts and ea-home.ts.
   The entry form is the new design as a static mock for now. It renders into #ea-entry-form-slot
   inside the "Enter the Awards" section, so the real form can replace EntryFormMock later. */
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
      {formSlot && createPortal(<EntryFormMock />, formSlot)}
    </>
  );
}

/* Step 1 of the new entry form, design only. The button does not submit anything yet. */
const ENTRY_FORM_MOCK = "<div class=\"ea-progress\"><p><b>Step 1 of 4</b> · About you</p><div class=\"ea-bars\"><span class=\"ea-on\"></span><span></span><span></span><span></span></div></div>\n          <div class=\"ea-card\">\n            <div class=\"ea-card-head\"><h3>About you</h3><p>Start with who you are. You’ll choose your categories next.</p></div>\n            <div class=\"ea-fields\">\n              <label class=\"ea-f\"><span>First name *</span><input id=\"f-first\" type=\"text\" autocomplete=\"off\"></label>\n              <label class=\"ea-f\"><span>Last name *</span><input id=\"f-last\" type=\"text\" autocomplete=\"off\"></label>\n              <label class=\"ea-f\"><span>Email *</span><input id=\"f-email\" type=\"email\" autocomplete=\"off\"></label>\n              <label class=\"ea-f\"><span>Company name (optional)</span><input id=\"f-company\" type=\"text\" autocomplete=\"off\"></label>\n              <label class=\"ea-f\"><span>LinkedIn profile or website *</span><input id=\"f-link\" type=\"url\" placeholder=\"https://\" autocomplete=\"off\"></label>\n              <label class=\"ea-f\"><span>Industry *</span><select id=\"f-industry\"><option>Choose your industry</option><option>Professional services</option><option>Technology and software</option><option>Finance and insurance</option><option>Health and wellness</option><option>Retail and e-commerce</option><option>Food and drink</option><option>Property and construction</option><option>Marketing and media</option><option>Education and coaching</option><option>Beauty and fashion</option><option>Travel and hospitality</option><option>Trades and local services</option><option>Other</option></select><small>The judges use your industry as context.</small></label>\n            </div>\n            <div class=\"ea-card-foot\"><button class=\"ea-btn\" type=\"button\">Continue to categories</button></div>\n          </div>";

function EntryFormMock() {
  return <div dangerouslySetInnerHTML={{ __html: ENTRY_FORM_MOCK }} />;
}
