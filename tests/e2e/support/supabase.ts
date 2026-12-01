/** Helpers that talk to local Supabase. They refuse to run against anything else. */

function local(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set; is local Supabase running (pnpm db:start)?`);
  const host = new URL(value).hostname;
  if (host !== "127.0.0.1" && host !== "localhost") {
    throw new Error(`${name} must point at local Supabase, got ${host}`);
  }
  return value;
}

async function admin(path: string, init?: RequestInit): Promise<Response> {
  const secretKey = process.env.E2E_SUPABASE_SECRET_KEY!;
  return fetch(`${local("E2E_SUPABASE_URL")}/auth/v1/admin${path}`, {
    ...init,
    headers: {
      apikey: secretKey,
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/json",
    },
  });
}

async function userId(email: string): Promise<string> {
  const { users } = (await (await admin("/users?per_page=1000")).json()) as {
    users: { id: string; email: string }[];
  };
  const user = users.find((candidate) => candidate.email === email);
  if (!user) throw new Error(`No user ${email}`);
  return user.id;
}

/** Creates a confirmed user with this password, or resets the password if the user exists. */
export async function ensureUser(email: string, password: string): Promise<void> {
  const created = await admin("/users", {
    method: "POST",
    body: JSON.stringify({ email, password, email_confirm: true }),
  });
  if (created.ok) return;

  const { error_code } = (await created.json()) as { error_code?: string };
  if (error_code !== "email_exists") {
    throw new Error(`Could not create ${email}: ${created.status} ${error_code}`);
  }

  const updated = await admin(`/users/${await userId(email)}`, {
    method: "PUT",
    body: JSON.stringify({ password }),
  });
  if (!updated.ok) throw new Error(`Could not set the password for ${email}: ${updated.status}`);
}

/** Writes one Finance month for the user, as scripts/finance-sync.mjs does. */
export async function seedFinanceMonth(
  email: string,
  month: { month: string; income: number; expenses: number },
): Promise<void> {
  const secretKey = process.env.E2E_SUPABASE_SECRET_KEY!;
  const response = await fetch(
    `${local("E2E_SUPABASE_URL")}/rest/v1/finance_monthly_summaries?on_conflict=user_id,month`,
    {
      method: "POST",
      headers: {
        apikey: secretKey,
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=minimal",
      },
      body: JSON.stringify({ user_id: await userId(email), currency: "USD", ...month }),
    },
  );
  if (!response.ok) throw new Error(`Could not seed Finance: ${response.status}`);
}

/** Writes one portfolio snapshot for the user, as scripts/portfolio-set.mjs does. */
export async function seedPortfolio(email: string, snapshot: object): Promise<void> {
  const secretKey = process.env.E2E_SUPABASE_SECRET_KEY!;
  const response = await fetch(
    `${local("E2E_SUPABASE_URL")}/rest/v1/finance_portfolio?on_conflict=user_id,as_of`,
    {
      method: "POST",
      headers: {
        apikey: secretKey,
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=minimal",
      },
      body: JSON.stringify({ user_id: await userId(email), currency: "USD", ...snapshot }),
    },
  );
  if (!response.ok) throw new Error(`Could not seed the portfolio: ${response.status}`);
}

/** Deletes the user's House savings, so tests start from the defaults. */
export async function resetHouse(email: string): Promise<void> {
  const secretKey = process.env.E2E_SUPABASE_SECRET_KEY!;
  const response = await fetch(
    `${local("E2E_SUPABASE_URL")}/rest/v1/house_savings?user_id=eq.${await userId(email)}`,
    { method: "DELETE", headers: { apikey: secretKey, Authorization: `Bearer ${secretKey}` } },
  );
  if (!response.ok) throw new Error(`Could not reset House: ${response.status}`);
}
