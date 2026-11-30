import { Fragment, useEffect, useId, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { submitHubSpotLead } from "@/lib/hubspot.functions";
import { CATEGORY_FACT_QUESTIONS, QUICK_FACT_QUESTIONS, quickFactNotes, shouldSendHomeEntry, toggleEvidence, type FactId } from "@/content/quick-facts";
import { SAVED_ENTRY_KEY } from "@/content/entry-categories";
import {
  emptyHomeEntryProgress,
  HOME_ENTRY_CATEGORIES,
  HOME_ENTRY_PROGRESS_KEY,
  HOME_ENTRY_STEPS,
  HOME_INDUSTRIES,
  homeEntrySubmission,
  restoreHomeEntryProgress,
  selectedHomeCategories,
  toggleHomeCategory,
  validateHomeEntryStep,
  type HomeEntryDetails,
  type HomeEntryProgress,
} from "@/content/home-entry";
import "./test-entry-form.css";
import "./home-entry-form.css";

const WINNER_FILES = ["A certificate with your title", "LinkedIn banner, square post and story", "Website badge and email signature", "A written assessment of your entry"];
const DETAIL_FIELDS: { key: keyof HomeEntryDetails; label: string; autoComplete: string; type: string; optional?: boolean }[] = [
  { key: "firstName", label: "First name", autoComplete: "given-name", type: "text" },
  { key: "lastName", label: "Last name", autoComplete: "family-name", type: "text" },
  { key: "email", label: "Email", autoComplete: "email", type: "email" },
  { key: "company", label: "Company name (optional)", autoComplete: "organization", type: "text", optional: true },
  { key: "profile", label: "LinkedIn profile or website", autoComplete: "url", type: "text" },
];

function hasProgress(progress: HomeEntryProgress) {
  return progress.step > 0
    || progress.selected.length > 0
    || Object.values(progress.details).some(Boolean)
    || Object.values(progress.quickFacts).some((value) => Array.isArray(value) ? value.length > 0 : Boolean(value))
    || Boolean(progress.standoutResult)
    || Boolean(progress.impactTitle);
}

export function HomeEntryForm() {
  const submitLead = useServerFn(submitHubSpotLead);
  const uid = useId();
  const [progress, setProgress] = useState(emptyHomeEntryProgress);
  const [loaded, setLoaded] = useState(false);
  const [restored, setRestored] = useState(false);
  const [done, setDone] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState("");
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const { step, details, selected, quickFacts, impactTitle } = progress;
  const categories = selectedHomeCategories(selected);
  const notes = quickFactNotes(quickFacts, selected);
  const stepName = HOME_ENTRY_STEPS[step] ?? HOME_ENTRY_STEPS[0];

  useEffect(() => {
    try {
      const raw = localStorage.getItem(HOME_ENTRY_PROGRESS_KEY);
      const saved = raw ? restoreHomeEntryProgress(raw) : null;
      if (saved && hasProgress(saved)) {
        setProgress(saved);
        setRestored(true);
      }
    } catch { /* The form still works when browser storage is blocked. */ }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded || done || !hasProgress(progress)) return;
    try { localStorage.setItem(HOME_ENTRY_PROGRESS_KEY, JSON.stringify(progress)); } catch { /* Storage is optional. */ }
  }, [progress, loaded, done]);

  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    sectionRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
    headingRef.current?.focus({ preventScroll: true });
  }, [step, done]);

  useEffect(() => {
    const footer = footerRef.current;
    if (step !== 1 || done || !footer) return;
    const observer = new ResizeObserver(() => sectionRef.current?.style.setProperty("--test-footer-height", `${footer.getBoundingClientRect().height}px`));
    observer.observe(footer);
    return () => observer.disconnect();
  }, [step, done]);

  const go = (next: number) => {
    moved.current = true;
    setErrors({});
    setSubmissionError("");
    setProgress((previous) => ({ ...previous, step: next }));
  };
  const clearError = (key: string) => setErrors((previous) => {
    const next = { ...previous };
    delete next[key];
    return next;
  });
  const validate = (target: number) => {
    const found = validateHomeEntryStep(progress, target);
    if (!Object.keys(found).length) return true;
    setErrors(found);
    const first = Object.keys(found)[0];
    requestAnimationFrame(() => { if (first) document.getElementById(`${uid}-${first}`)?.focus(); });
    return false;
  };
  const next = () => { if (validate(step)) go(step + 1); };

  const confirm = async () => {
    if (submitting) return;
    for (const target of [0, 1, 2]) {
      const found = validateHomeEntryStep(progress, target);
      if (Object.keys(found).length) {
        go(target);
        setErrors(found);
        return;
      }
    }

    setSubmitting(true);
    setSubmissionError("");
    const submission = homeEntrySubmission(progress);
    try {
      const cookie = document.cookie.split(";").map((part) => part.trim()).find((part) => part.startsWith("hubspotutk="))?.slice("hubspotutk=".length);
      if (shouldSendHomeEntry(window.location.hostname)) {
        const result = await submitLead({
          data: {
            fields: submission.fields,
            context: {
              pageUri: window.location.href.split("#")[0] ?? window.location.href,
              pageName: document.title,
              ...(cookie ? { hutk: decodeURIComponent(cookie) } : {}),
              ...(document.referrer ? { referrer: document.referrer } : {}),
            },
          },
        });
        if (!result.ok) throw new Error("Submission failed");
      }
      try {
        sessionStorage.setItem(SAVED_ENTRY_KEY, JSON.stringify(submission.saved));
        localStorage.removeItem(HOME_ENTRY_PROGRESS_KEY);
      } catch { /* Storage is optional; submission and payment still work. */ }
      if (submission.destination) {
        window.location.assign(submission.destination);
        return;
      }
    } catch {
      setSubmissionError("Your entry could not be sent. Your answers are kept. Please try again.");
      setSubmitting(false);
      return;
    }

    setSubmitting(false);
    moved.current = true;
    setRestored(false);
    setDone(true);
  };

  const error = (key: string) => errors[key] ? <p className="test-entry-error" id={`${uid}-${key}-error`} role="alert">{errors[key]}</p> : null;
  const inputProps = (key: string) => ({ id: `${uid}-${key}`, "aria-invalid": Boolean(errors[key]), ...(errors[key] ? { "aria-describedby": `${uid}-${key}-error` } : {}) });
  const header = (title: string, intro: string) => (
    <div className="test-entry-header">
      <h3 className="test-entry-heading" ref={headingRef} tabIndex={-1}>{title}</h3>
      <p>{intro}</p>
    </div>
  );
  const action = (label: string, onClick: () => void, disabled = false) => (
    <Button className="test-entry-action" type="button" disabled={disabled || submitting} onClick={onClick}>
      {submitting ? "Sending your entry…" : label}
    </Button>
  );
  const back = () => <Button className="test-entry-action" type="button" variant="outline" onClick={() => go(step - 1)}>Back</Button>;
  const footer = (label: string, onClick: () => void, note?: React.ReactNode) => (
    <div className="test-entry-footer">
      <div className="test-entry-footer-main">{step > 0 ? back() : <span />}{action(label, onClick)}</div>
      {note && <p className="test-entry-note">{note}</p>}
    </div>
  );

  const factQuestion = (id: FactId | "evidence", question: string, options: readonly string[], help?: string) => (
    <fieldset className="home-entry-fact" aria-describedby={errors[id] ? `${uid}-${id}-error` : undefined}>
      <legend className="home-entry-score-name">{question}</legend>
      {help && <p className="home-entry-score-question">{help}</p>}
      <div className={`home-entry-score-buttons home-entry-fact-buttons${id === "team" ? " home-entry-team-buttons" : ""}`}>
        {options.map((value, index) => <label key={value} htmlFor={index === 0 ? `${uid}-${id}` : `${uid}-${id}-${index}`}>
          <input id={index === 0 ? `${uid}-${id}` : `${uid}-${id}-${index}`} type={id === "evidence" ? "checkbox" : "radio"} name={`${uid}-${id}`} value={value} checked={id === "evidence" ? quickFacts.evidence.includes(value) : quickFacts[id] === value} aria-label={value} aria-invalid={Boolean(errors[id])} onChange={() => {
            setProgress((previous) => ({ ...previous, quickFacts: { ...previous.quickFacts, [id]: id === "evidence" ? toggleEvidence(previous.quickFacts.evidence, value) : value } }));
            clearError(id);
          }} />
          <span aria-hidden="true">{value}</span>
        </label>)}
      </div>
      {error(id)}
    </fieldset>
  );

  let card: React.ReactNode;
  if (done) {
    card = <div className="test-entry-confirmation">
      <span className="test-entry-success"><Check aria-hidden="true" size={28} /></span>
      <h3 className="test-entry-heading" ref={headingRef} tabIndex={-1}>Your entry is in</h3>
      <p>Thanks, {details.firstName.trim()}. We've received your entry for New Business. There's nothing to pay.</p>
      <div className="test-entry-next">
        <h4>What happens next</h4>
        <ol>
          <li>A confirmation is on its way to {details.email}.</li>
          <li>We check that your business started trading within the last three years and has paying customers, then assess your entry against our published criteria.</li>
          <li>You'll hear from us within five business days, whether you're selected or not. If your business doesn't meet the New Business rule, we'll tell you in that reply.</li>
        </ol>
      </div>
      <div className="test-entry-confirmation-links">
        <Button variant="outline" className="test-entry-action" asChild><Link to="/winners">See this year's winners</Link></Button>
        <Button variant="link" className="test-entry-edit" asChild><Link to="/criteria">Read the criteria</Link></Button>
      </div>
    </div>;
  } else if (step === 1) {
    card = <>
      {header("What would you like us to assess?", "Choose the category that best fits your strongest result. Each category you enter is assessed separately, and you'll receive a decision for each one.")}
      <fieldset><legend className="sr-only">Categories</legend>
        {HOME_ENTRY_CATEGORIES.map((category) => <Fragment key={category.id}>
          <label className="test-entry-row" htmlFor={`${uid}-category-${category.id}`} data-selected={selected.includes(category.id)}>
            <span className="test-entry-checkbox"><input id={`${uid}-category-${category.id}`} type="checkbox" aria-label={category.name} checked={selected.includes(category.id)} onChange={() => {
              setProgress((previous) => toggleHomeCategory(previous, category.id));
              clearError("categories");
            }} /><span>{selected.includes(category.id) && <Check aria-hidden="true" size={16} />}</span></span>
            <span>
              <span className="test-entry-row-top"><span className="test-entry-category-name">{category.name}</span></span>
              <span className="test-entry-description test-entry-description-full">{category.description}</span>
              <span className="test-entry-description test-entry-description-desktop">{category.desktopDescription}</span>
              {selected.includes(category.id) && category.id !== "impact" && <span className="test-entry-title">Winner title: {category.title}</span>}
            </span>
          </label>
          {category.id === "impact" && selected.includes(category.id) && <fieldset className="test-entry-radio home-entry-impact">
            <legend>Which title fits your result?</legend>
            {["Social Impact Award", "Environmental Impact Award"].map((title, index) => <label key={title} htmlFor={index === 0 ? `${uid}-impactTitle` : `${uid}-impact-title-${index}`}>
              <input id={index === 0 ? `${uid}-impactTitle` : `${uid}-impact-title-${index}`} type="radio" name={`${uid}-impactTitle`} value={title} checked={impactTitle === title} aria-label={title} aria-invalid={Boolean(errors["impactTitle"])} {...(errors["impactTitle"] ? { "aria-describedby": `${uid}-impactTitle-error` } : {})} onChange={() => {
                setProgress((previous) => ({ ...previous, impactTitle: title }));
                clearError("impactTitle");
              }} />{title}
            </label>)}
            {error("impactTitle")}
          </fieldset>}
        </Fragment>)}
      </fieldset>
      {error("categories")}
      <div className="test-entry-footer test-entry-category-footer" ref={footerRef}>
        <div className="test-entry-footer-main">
          {back()}
          <div className="test-entry-checkout">
            <div className="test-entry-total" aria-live="polite" aria-atomic="true">
              <div className="test-entry-count">{categories.length ? `${categories.length} ${categories.length === 1 ? "category" : "categories"} selected` : "Select a category to continue."}</div>
            </div>
            {action("Continue", next, !categories.length)}
          </div>
        </div>
      </div>
    </>;
  } else if (step === 2) {
    card = <>
      {header("A few quick facts", "Tap what fits. No long answers. The panel checks these against your website.")}
      {QUICK_FACT_QUESTIONS.map((question) => <div className="home-entry-fact-block" key={question.id}>
        {factQuestion(question.id, question.question, question.options, "help" in question ? question.help : undefined)}
        {notes.filter((note) => note.parent === question.id).map((note) => <p className="home-entry-notice" key={note.text}>{note.text}</p>)}
        {CATEGORY_FACT_QUESTIONS.filter((extra) => extra.parent === question.id && selected.includes(extra.category)).map((extra) => <div className="home-entry-category-fact" key={extra.id}>
          <p className="home-entry-fact-category">For {HOME_ENTRY_CATEGORIES.find((category) => category.id === extra.category)?.name}</p>
          {factQuestion(extra.id, extra.question, extra.options)}
          {notes.filter((note) => note.parent === extra.id).map((note) => <p className="home-entry-notice" key={note.text}>{note.text}</p>)}
        </div>)}
        {question.id === "revenue" && selected.includes("growth") && <div className="home-entry-category-fact"><p className="home-entry-fact-category">For Business Growth</p><p>This answer and your trading time are what the panel uses. Nothing more to tap.</p></div>}
      </div>)}
      <div className="test-entry-fields"><div className="test-entry-field">
        <label htmlFor={`${uid}-standoutResult`}>Your standout result in one sentence (optional)</label>
        <Input id={`${uid}-standoutResult`} placeholder="One sentence is enough." maxLength={160} value={progress.standoutResult} onChange={(event) => setProgress((previous) => ({ ...previous, standoutResult: event.target.value.slice(0, 160) }))} aria-describedby={`${uid}-standoutCounter`} />
        <p className="home-entry-counter" id={`${uid}-standoutCounter`}>{progress.standoutResult.length} / 160</p>
      </div></div>
      {submissionError && <p className="test-entry-error home-entry-submission-error" role="alert">{submissionError}</p>}
      {footer("Complete my application", confirm, <>Next, we save your entry and show your price on a secure payment page. By submitting, you agree to the <Link to="/terms-and-conditions">Terms and Conditions</Link>.</>)}
    </>;
  } else {
    card = <>
      {header("About you", "Start with who you are. You'll choose your categories next.")}
      <div className="test-entry-fields test-entry-details">
        {DETAIL_FIELDS.map((field) => <div className="test-entry-field" key={field.key}>
          <label htmlFor={`${uid}-${field.key}`}>{field.label}{!field.optional && <span aria-hidden="true"> *</span>}</label>
          <Input {...inputProps(field.key)} type={field.type} autoComplete={field.autoComplete} required={!field.optional} {...(field.key === "profile" ? { placeholder: "https://", inputMode: "url" as const } : {})} value={details[field.key]} onChange={(event) => {
            setProgress((previous) => ({ ...previous, details: { ...previous.details, [field.key]: event.target.value } }));
            clearError(field.key);
          }} />
          {error(field.key)}
        </div>)}
        <div className="test-entry-field">
          <label htmlFor={`${uid}-industry`}>Industry <span aria-hidden="true">*</span></label>
          <select {...inputProps("industry")} required value={details.industry} onChange={(event) => {
            setProgress((previous) => ({ ...previous, details: { ...previous.details, industry: event.target.value } }));
            clearError("industry");
          }}><option value="" disabled>Choose your industry</option>{HOME_INDUSTRIES.map((industry) => <option key={industry} value={industry}>{industry}</option>)}</select>
          <p className="test-entry-industry-help">The judges use your industry as context.</p>
          {error("industry")}
        </div>
      </div>
      {footer("Continue to categories", next)}
    </>;
  }

  return <section id="submit" className={`test-entry home-entry${step === 1 && !done ? " test-entry-step-categories" : ""}`} ref={sectionRef}>
    <div className="test-entry-column">
      <div className="test-entry-intro"><h2>Enter the 2026 Awards.</h2><p>Three short steps. We reply to every entry either way, within five business days.</p></div>
      {!done && <div className="test-entry-progress" aria-label={`Step ${step + 1} of 3: ${stepName}`}><strong>Step {step + 1} of 3</strong> · {stepName}<div className="test-entry-bars" aria-hidden="true">{HOME_ENTRY_STEPS.map((name, index) => <span key={name} data-filled={index <= step} />)}</div></div>}
      <div className="test-entry-card">{restored && !done && <div className="test-entry-welcome"><Check aria-hidden="true" />Welcome back. We kept your answers.</div>}{card}</div>
      {step === 1 && !done && <div className="test-entry-benefits"><h4>Every winner gets</h4><ul>{WINNER_FILES.map((file) => <li key={file}><Check aria-hidden="true" />{file}</li>)}</ul><p>The same files for every category, with the title you won on them.</p></div>}
    </div>
  </section>;
}
