/** The identity the E2E server approves. Exists only in local Supabase. */
export const E2E_EMAIL = "e2e@hub.test";
/** A real account that is not approved. */
export const E2E_UNAPPROVED_EMAIL = "e2e-unapproved@hub.test";
/** Test-only password for both accounts; local Supabase only (see support/supabase.ts). */
export const E2E_PASSWORD = "e2e-local-only-password-3f9c1a";
/** The Finance month seeded for the E2E user (newest month, so it's the one shown). */
export const E2E_FINANCE_MONTH = { month: "2099-12-01", income: 12829.03, expenses: 22095.7 };
