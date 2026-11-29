# 0002 — Email + password login

Date: 2026-11-29 · Status: Accepted · Supersedes the "6-digit email code" login in [architecture.md](../architecture.md)

**Context.** HUB originally signed in with a 6-digit code sent by email. In production, Supabase's built-in email service only sends its default template, which contains a sign-in _link_, not a code; editing the template requires connecting a custom SMTP provider (e.g. Resend). A link-based flow breaks on iPad/iPhone when the email app opens a different browser than the one HUB runs in.

**Decision.** Sign in with **email + password** (`signInWithPassword`). The single account has a long random password kept in a password manager, which autofills it.

- Every failure shows the same message, and an unapproved email is never checked against Supabase, so the form doesn't reveal which email is allowed.
- Everything else is unchanged: sign-ups disabled, `HUB_APPROVED_EMAIL` enforced by `requireUser()` and the proxy, HttpOnly session cookies.
- Supabase rate-limits password attempts. Local config requires passwords of 16+ characters.

**Trade-off.** The password is now the only factor; access to the email inbox is no longer required. With a 30+ character random password this is acceptable for a personal app.

**Revisit** if a second factor is wanted: Supabase supports TOTP (authenticator-app) MFA, which can be added to the login flow. Email codes can come back once custom SMTP is configured.
