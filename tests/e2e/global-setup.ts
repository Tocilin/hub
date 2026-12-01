import {
  E2E_EMAIL,
  E2E_FINANCE_MONTH,
  E2E_PASSWORD,
  E2E_PORTFOLIO,
  E2E_UNAPPROVED_EMAIL,
} from "./support/constants";
import { ensureUser, resetHouse, seedFinanceMonth, seedPortfolio } from "./support/supabase";

export default async function globalSetup() {
  await ensureUser(E2E_EMAIL, E2E_PASSWORD);
  await ensureUser(E2E_UNAPPROVED_EMAIL, E2E_PASSWORD);
  await seedFinanceMonth(E2E_EMAIL, E2E_FINANCE_MONTH);
  await seedPortfolio(E2E_EMAIL, E2E_PORTFOLIO);
  await resetHouse(E2E_EMAIL);
}
