#!/usr/bin/env node
// Writes one month of Finance totals (from Monarch) into HUB's database.
//
//   pnpm finance:sync --month 2026-11 --income 12829.03 --expenses 22095.70
//
// Reads SUPABASE_URL, SUPABASE_SECRET_KEY and HUB_APPROVED_EMAIL from environment
// variables (the nightly cloud routine) or from .env.sync.local (gitignored, local runs;
// see src/modules/finance/README.md). Environment variables win. Never prints the key.

import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";

function fail(message) {
  console.error(`finance-sync: ${message}`);
  process.exit(1);
}

function readEnvFile(path) {
  let text;
  try {
    text = readFileSync(path, "utf8");
  } catch {
    return {};
  }
  const env = {};
  for (const line of text.split("\n")) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (match) env[match[1]] = match[2].replace(/^["']|["']$/g, "");
  }
  return env;
}

const fileEnv = readEnvFile(new URL("../.env.sync.local", import.meta.url));
const env = {};
for (const name of ["SUPABASE_URL", "SUPABASE_SECRET_KEY", "HUB_APPROVED_EMAIL"]) {
  env[name] = process.env[name] || fileEnv[name];
  if (!env[name]) {
    fail(
      `${name} is not set (environment variable or .env.sync.local; see src/modules/finance/README.md)`,
    );
  }
}

const { values } = parseArgs({
  options: {
    month: { type: "string" },
    income: { type: "string" },
    expenses: { type: "string" },
    currency: { type: "string", default: "USD" },
  },
});

if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(values.month ?? "")) fail("--month must look like 2026-11");
const amount = (name) => {
  const value = Number(values[name]);
  if (values[name] === undefined || !Number.isFinite(value) || value < 0) {
    fail(`--${name} must be a number ≥ 0 (spending as a positive amount)`);
  }
  return Math.round(value * 100) / 100;
};
const income = amount("income");
const expenses = amount("expenses");
if (!/^[A-Z]{3}$/.test(values.currency)) fail("--currency must be a code like USD");

const baseUrl = env.SUPABASE_URL.replace(/\/$/, "");
const headers = {
  apikey: env.SUPABASE_SECRET_KEY,
  Authorization: `Bearer ${env.SUPABASE_SECRET_KEY}`,
  "Content-Type": "application/json",
};

const usersResponse = await fetch(`${baseUrl}/auth/v1/admin/users?per_page=1000`, { headers });
if (!usersResponse.ok) fail(`could not list users (HTTP ${usersResponse.status})`);
const { users } = await usersResponse.json();
const email = env.HUB_APPROVED_EMAIL.trim().toLowerCase();
const user = users.find((candidate) => candidate.email?.toLowerCase() === email);
if (!user) fail("no Supabase user with HUB_APPROVED_EMAIL");

const row = {
  user_id: user.id,
  month: `${values.month}-01`,
  income,
  expenses,
  currency: values.currency,
  synced_at: new Date().toISOString(),
};
const upsert = await fetch(
  `${baseUrl}/rest/v1/finance_monthly_summaries?on_conflict=user_id,month`,
  {
    method: "POST",
    headers: { ...headers, Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify(row),
  },
);
if (!upsert.ok)
  fail(`could not save ${values.month} (HTTP ${upsert.status}: ${await upsert.text()})`);

console.log(
  `finance-sync: saved ${values.month} income=${income} expenses=${expenses} ${values.currency}`,
);
