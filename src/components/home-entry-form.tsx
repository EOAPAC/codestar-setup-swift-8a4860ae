import { Fragment, useEffect, useId, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { submitHubSpotLead } from "@/lib/hubspot.functions";
import { SAVED_ENTRY_KEY } from "@/content/entry-categories";
import {
  emptyHomeEntryProgress,
  HOME_ENTRY_CATEGORIES,
  HOME_ENTRY_PROGRESS_KEY,
  HOME_ENTRY_STEPS,
  HOME_INDUSTRIES,
  HOME_SCORE_QUESTIONS,
  HOME_STANDOUT_MAX,
  HOME_STANDOUT_QUESTION,
  homeEntrySubmission,
  HOME_INDUSTRY_OTHER,
  HOME_INDUSTRY_OTHER_MAX,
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
    || Object.values(progress.scores).some(Boolean)
    || Boolean(progress.standout)
    || Boolean(progress.impactTitle);
}

export function HomeEntryForm() {
  const submitLead = useServerFn(submitHubSpotLead);
  const uid = useId();
  const [progress, setProgress] = useState(emptyHomeEntryProgress);
  const [loaded, setLoaded] = useState(false);
  const [restored, setRestored] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState("");
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const { step, details, selected, scores, standout, impactTitle } = progress;
  const categories = selectedHomeCategories(selected);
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
    if (!loaded || !hasProgress(progress)) return;
    try { localStorage.setItem(HOME_ENTRY_PROGRESS_KEY, JSON.stringify(progress)); } catch { /* Storage is optional. */ }
  }, [progress, loaded]);

  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    sectionRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  useEffect(() => {
    const footer = footerRef.current;
    if (step !== 1 || !footer) return;
    const observer = new ResizeObserver(() => sectionRef.current?.style.setProperty("--test-footer-height", `${footer.getBoundingClientRect().height}px`));
    observer.observe(footer);
    return () => observer.disconnect();
  }, [step]);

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
      try {
        sessionStorage.setItem(SAVED_ENTRY_KEY, JSON.stringify(submission.saved));
        localStorage.removeItem(HOME_ENTRY_PROGRESS_KEY);
      } catch { /* Storage is optional; submission and payment still work. */ }
      window.location.assign(submission.destination);
    } catch {
      setSubmissionError("Your entry could not be sent. Your answers are kept. Please try again.");
      setSubmitting(false);
    }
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

  let card: React.ReactNode;
  if (step === 1) {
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
      {header("Score yourself", "Tap a number for the first two, then a few sentences on your standout achievement.")}
      {HOME_SCORE_QUESTIONS.map((question) => <fieldset className="home-entry-score" key={question.id} aria-describedby={errors[question.id] ? `${uid}-${question.id}-error` : undefined}>
        <legend><span className="home-entry-score-name">{question.name}</span><span className="home-entry-score-question">{question.question}</span></legend>
        <div className="home-entry-score-buttons">
          {[1, 2, 3, 4, 5].map((value) => <label key={value} htmlFor={value === 1 ? `${uid}-${question.id}` : `${uid}-${question.id}-${value}`}>
            <input id={value === 1 ? `${uid}-${question.id}` : `${uid}-${question.id}-${value}`} type="radio" name={`${uid}-${question.id}`} value={value} checked={scores[question.id] === value} aria-label={`${question.name} ${value} out of 5`} aria-invalid={Boolean(errors[question.id])} onChange={() => {
              setProgress((previous) => ({ ...previous, scores: { ...previous.scores, [question.id]: value } }));
              clearError(question.id);
            }} />
            <span aria-hidden="true">{value}</span>
          </label>)}
        </div>
        <div className="home-entry-score-ends" aria-hidden="true"><span>{question.left}</span><span>{question.right}</span></div>
        {error(question.id)}
      </fieldset>)}
      <div className="home-entry-score home-entry-standout">
        <label htmlFor={`${uid}-standout`}><span className="home-entry-score-name">{HOME_STANDOUT_QUESTION.name}</span><span className="home-entry-score-question">{HOME_STANDOUT_QUESTION.question}</span></label>
        <Textarea id={`${uid}-standout`} rows={5} maxLength={HOME_STANDOUT_MAX} required value={standout} aria-invalid={Boolean(errors["standout"])} aria-describedby={errors["standout"] ? `${uid}-standout-hint ${uid}-standout-error` : `${uid}-standout-hint`} onChange={(event) => {
          setProgress((previous) => ({ ...previous, standout: event.target.value }));
          clearError("standout");
        }} />
        <p className="home-entry-standout-hint" id={`${uid}-standout-hint`}>{HOME_STANDOUT_QUESTION.hint}</p>
        {error("standout")}
      </div>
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
            const industry = event.target.value;
            // Leaving "Other" hides the typed industry, so it is cleared with it.
            setProgress((previous) => ({ ...previous, details: { ...previous.details, industry, industryOther: industry === HOME_INDUSTRY_OTHER ? previous.details.industryOther : "" } }));
            clearError("industry");
            clearError("industryOther");
          }}><option value="" disabled>Choose your industry</option>{HOME_INDUSTRIES.map((industry) => <option key={industry} value={industry}>{industry}</option>)}</select>
          <p className="test-entry-industry-help">The judges use your industry as context.</p>
          {error("industry")}
          {details.industry === HOME_INDUSTRY_OTHER && <div className="home-entry-industry-other">
            <label htmlFor={`${uid}-industryOther`}>Your industry <span aria-hidden="true">*</span></label>
            <Input {...inputProps("industryOther")} type="text" required maxLength={HOME_INDUSTRY_OTHER_MAX} placeholder="e.g. Veterinary clinics" value={details.industryOther} onChange={(event) => {
              setProgress((previous) => ({ ...previous, details: { ...previous.details, industryOther: event.target.value } }));
              clearError("industryOther");
            }} />
            {error("industryOther")}
          </div>}
        </div>
      </div>
      {footer("Continue to categories", next)}
    </>;
  }

  return <section id="submit" className={`test-entry home-entry${step === 1 ? " test-entry-step-categories" : ""}`} ref={sectionRef}>
    <div className="test-entry-column">
      <div className="test-entry-intro"><h2>Enter the 2026 Awards.</h2><p>Three short steps. We reply to every entry either way, within five business days.</p></div>
      <div className="test-entry-progress" aria-label={`Step ${step + 1} of 3: ${stepName}`}><strong>Step {step + 1} of 3</strong> · {stepName}<div className="test-entry-bars" aria-hidden="true">{HOME_ENTRY_STEPS.map((name, index) => <span key={name} data-filled={index <= step} />)}</div></div>
      <div className="test-entry-card">{restored && <div className="test-entry-welcome"><Check aria-hidden="true" />Welcome back. We kept your answers.</div>}{card}</div>
      {step === 1 && <div className="test-entry-benefits"><h4>Every winner gets</h4><ul>{WINNER_FILES.map((file) => <li key={file}><Check aria-hidden="true" />{file}</li>)}</ul><p>The same files for every category, with the title you won on them.</p></div>}
    </div>
  </section>;
}
