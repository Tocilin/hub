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

  const { users } = (await (await admin("/users?per_page=1000")).json()) as {
    users: { id: string; email: string }[];
  };
  const user = users.find((candidate) => candidate.email === email);
  if (!user) throw new Error(`${email} exists but was not listed`);
  const updated = await admin(`/users/${user.id}`, {
    method: "PUT",
    body: JSON.stringify({ password }),
  });
  if (!updated.ok) throw new Error(`Could not set the password for ${email}: ${updated.status}`);
}
