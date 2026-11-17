import * as v from "valibot";
import { serializedDateSchema } from "./shared-schema";

const planLimits = v.object({
  storageBytes: v.number(),
  maxFileBytes: v.number(),
  maxDisciplinesPerSemester: v.nullable(v.number()),
  quizzesPerMonth: v.optional(v.number()),
});

export const billingSchema = v.object({
  plan: v.string(),
  subscriptionStatus: v.nullable(v.string()),
  currentPeriodEnd: v.nullable(serializedDateSchema),
  prices: v.object({ monthlyCents: v.number(), yearlyCents: v.number() }),
  limits: v.object({ FREE: planLimits, PRO: planLimits }),
  checkoutAvailable: v.boolean(),
  paymentMethods: v.array(v.string()),
  isAdmin: v.boolean(),
  trialEndsAt: v.optional(v.nullable(serializedDateSchema)),
  trialActive: v.optional(v.boolean()),
});
export type Billing = v.InferOutput<typeof billingSchema>;
export type BillingInterval = "monthly" | "yearly";

export const redirectSchema = v.object({ url: v.string() });
export const cancelSchema = v.object({ currentPeriodEnd: v.nullable(serializedDateSchema) });

const commissionStatus = v.picklist(["PENDING", "AVAILABLE", "PAID", "CANCELED", "FROZEN"]);
export type CommissionStatus = v.InferOutput<typeof commissionStatus>;
const totals = v.record(v.string(), v.number());

const commission = v.object({
  id: v.string(),
  amountCents: v.number(),
  status: commissionStatus,
  availableAt: serializedDateSchema,
  paidAt: v.nullable(serializedDateSchema),
  createdAt: serializedDateSchema,
});

const terms = { commissionPct: v.number(), holdDays: v.number() };

export const affiliateSchema = v.variant("status", [
  v.object({ status: v.literal("NONE"), ...terms }),
  v.object({ status: v.literal("BLOCKED"), ...terms }),
  v.object({
    status: v.literal("ACTIVE"),
    ...terms,
    code: v.string(),
    link: v.string(),
    referrals: v.array(v.object({ name: v.string(), plan: v.string(), createdAt: serializedDateSchema })),
    commissions: v.array(commission),
    totals,
  }),
]);
export type Affiliate = v.InferOutput<typeof affiliateSchema>;

const person = v.object({ name: v.string(), email: v.string() });

export const adminAffiliatesSchema = v.array(
  v.object({
    id: v.string(),
    name: v.string(),
    email: v.string(),
    referralCode: v.nullable(v.string()),
    affiliateStatus: v.nullable(v.string()),
    affiliateBlockedAt: v.nullable(serializedDateSchema),
    affiliateBlockReason: v.nullable(v.string()),
    referralCount: v.number(),
    totals,
  }),
);
export type AdminAffiliate = v.InferOutput<typeof adminAffiliatesSchema>[number];

export const adminCommissionsSchema = v.array(
  v.object({
    ...commission.entries,
    paymentId: v.string(),
    affiliate: v.object({ id: v.string(), ...person.entries }),
    referredUser: v.nullable(person),
  }),
);
export type AdminCommission = v.InferOutput<typeof adminCommissionsSchema>[number];

export const publicPlansSchema = v.object({
  prices: v.object({ monthlyCents: v.number(), yearlyCents: v.number() }),
  limits: v.object({ FREE: planLimits, PRO: planLimits }),
  affiliate: v.object({ commissionPct: v.number(), holdDays: v.number() }),
});
export type PublicPlans = v.InferOutput<typeof publicPlansSchema>;
