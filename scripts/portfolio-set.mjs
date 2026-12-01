#!/usr/bin/env node
// Writes one Finance portfolio snapshot into HUB's database. The amounts live only there,
// never in the code (the repository is public).
//
//   pnpm portfolio:set --as-of 2026-12-01 --change=-1000 --change-percent=-0.5 \
//     --holding "Real estate=300000:amber" --holding "Cash=10000:teal"
//
// Each --holding is "Name=amount:color", largest first; color is an app color (blue, green,
// amber, rose, violet, teal, fuchsia, slate). --change and --change-percent are optional.
// Reads SUPABASE_URL, SUPABASE_SECRET_KEY and HUB_APPROVED_EMAIL like finance-sync.mjs.
// Never prints the key.

import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";

const COLORS = ["blue", "green", "amber", "rose", "violet", "teal", "fuchsia", "slate"];

function fail(message) {
  console.error(`portfolio-set: ${message}`);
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
  if (!env[name]) fail(`${name} is not set (environment variable or .env.sync.local)`);
}

const { values } = parseArgs({
  options: {
    "as-of": { type: "string" },
    holding: { type: "string", multiple: true },
    change: { type: "string" },
    "change-percent": { type: "string" },
    currency: { type: "string", default: "USD" },
  },
});

const asOf = values["as-of"] ?? "";
if (!/^\d{4}-\d{2}-\d{2}$/.test(asOf)) fail("--as-of must look like 2026-12-01");
if (!values.holding?.length) fail("give at least one --holding");

const holdings = values.holding.map((text) => {
  const match = text.match(/^(.+)=([\d.]+):([a-z]+)$/);
  if (!match) fail(`--holding "${text}" must look like "Name=amount:color"`);
  const [, name, amountText, color] = match;
  const amount = Number(amountText);
  if (!Number.isFinite(amount) || amount < 0) fail(`--holding "${text}": bad amount`);
  if (!COLORS.includes(color)) fail(`--holding "${text}": color must be one of ${COLORS}`);
  return { name: name.trim(), amount: Math.round(amount), color };
});

const number = (name) => {
  if (values[name] === undefined) return null;
  const value = Number(values[name]);
  if (!Number.isFinite(value)) fail(`--${name} must be a number`);
  return value;
};
const changeAmount = number("change");
const changePercent = number("change-percent");
if ((changeAmount === null) !== (changePercent === null)) {
  fail("give both --change and --change-percent, or neither");
}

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

const upsert = await fetch(`${baseUrl}/rest/v1/finance_portfolio?on_conflict=user_id,as_of`, {
  method: "POST",
  headers: { ...headers, Prefer: "resolution=merge-duplicates,return=minimal" },
  body: JSON.stringify({
    user_id: user.id,
    as_of: asOf,
    currency: values.currency,
    holdings,
    change_amount: changeAmount,
    change_percent: changePercent,
    updated_at: new Date().toISOString(),
  }),
});
if (!upsert.ok) fail(`could not save (HTTP ${upsert.status}: ${await upsert.text()})`);

console.log(`portfolio-set: saved ${asOf} with ${holdings.length} holdings`);
