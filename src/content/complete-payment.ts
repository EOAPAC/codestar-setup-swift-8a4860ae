import { checkoutUrl } from "./entry-categories";

export function completePaymentDestination(showMock: boolean, paidCount: number, email: string): string {
  return showMock ? "/thank-you" : checkoutUrl(paidCount, email);
}