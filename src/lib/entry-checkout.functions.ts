import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { createEntryCheckoutSession, readCheckoutStatus } from "./entry-checkout.server";

/** Creates the embedded Checkout Session for /complete. Amount and quantity are worked out on the server. */
export const createEntryCheckout = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z
      .object({
        email: z.string().trim().email().max(254),
        firstName: z.string().trim().max(100),
        categories: z.array(z.string().min(1).max(60)).min(1).max(10),
      })
      .parse(data),
  )
  .handler(async ({ data }) => createEntryCheckoutSession(getRequest(), data));

/** Status of a Checkout Session for /thank-you. Returns the status only, never payment or customer details. */
export const getCheckoutStatus = createServerFn({ method: "GET" })
  .inputValidator((data) => z.object({ sessionId: z.string().regex(/^cs_(test|live)_[A-Za-z0-9]{8,250}$/) }).parse(data))
  .handler(async ({ data }) => ({ status: await readCheckoutStatus(data.sessionId) }));
