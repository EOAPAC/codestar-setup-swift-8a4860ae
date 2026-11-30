import { useServerFn } from "@tanstack/react-start";
import { submitHubSpotLead } from "@/lib/hubspot.functions";
import { SAVED_ENTRY_KEY } from "@/content/entry-categories";
import { FINAL_ENTRY_PROGRESS_KEY, finalEntrySubmission } from "@/content/final-entry";
import type { TestProgress } from "@/content/test-entry";
import { EntryWizard } from "./test-entry-form";

export function FinalEntryForm({ embedded = false }: { embedded?: boolean }) {
  const submitLead = useServerFn(submitHubSpotLead);
  const submit = async (progress: TestProgress) => {
    const submission = finalEntrySubmission(progress);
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
    if (!result.ok) throw new Error("Your entry could not be sent. Your answers are kept. Please try again.");
    try {
      sessionStorage.setItem(SAVED_ENTRY_KEY, JSON.stringify(submission.saved));
      localStorage.removeItem(FINAL_ENTRY_PROGRESS_KEY);
    } catch { /* Storage is optional; submission and payment still work. */ }
    if (submission.checkout) window.location.assign(submission.checkout);
  };
  return <EntryWizard onSubmit={submit} storageKey={FINAL_ENTRY_PROGRESS_KEY} embedded={embedded} />;
}