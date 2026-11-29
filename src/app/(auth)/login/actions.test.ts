import { beforeEach, describe, expect, it, vi } from "vitest";

const auth = { signInWithPassword: vi.fn() };
const redirect = vi.fn();

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ redirect: (to: string) => redirect(to) }));
vi.mock("@/platform/env.server", () => ({
  getServerEnv: () => ({ HUB_APPROVED_EMAIL: "me@example.com" }),
}));
vi.mock("@/platform/supabase/server", () => ({
  createSupabaseServerClient: async () => ({ auth }),
}));

const { login } = await import("./actions");

const signIn = (email: string, password: string) => {
  const data = new FormData();
  data.set("email", email);
  data.set("password", password);
  return login({}, data);
};

beforeEach(() => {
  vi.clearAllMocks();
  auth.signInWithPassword.mockResolvedValue({ error: null });
});

describe("login", () => {
  it("signs the approved user in and goes home", async () => {
    await signIn(" Me@Example.com ", "correct horse battery staple");
    expect(auth.signInWithPassword).toHaveBeenCalledWith({
      email: "me@example.com",
      password: "correct horse battery staple",
    });
    expect(redirect).toHaveBeenCalledWith("/");
  });

  it("asks for both fields before calling Supabase", async () => {
    expect(await signIn("nope", "secret")).toEqual({
      email: "nope",
      error: "Enter your email and password.",
    });
    expect(await signIn("me@example.com", "")).toMatchObject({
      error: "Enter your email and password.",
    });
    expect(auth.signInWithPassword).not.toHaveBeenCalled();
  });

  it("gives the same answer for a wrong password and an unapproved email", async () => {
    auth.signInWithPassword.mockResolvedValue({
      error: { code: "invalid_credentials", status: 400 },
    });
    const wrongPassword = await signIn("me@example.com", "wrong");
    const otherEmail = await signIn("other@example.com", "anything");

    expect(wrongPassword.error).toBe("Incorrect email or password.");
    expect(otherEmail.error).toBe(wrongPassword.error);
    // The unapproved email never reaches Supabase.
    expect(auth.signInWithPassword).toHaveBeenCalledTimes(1);
    expect(redirect).not.toHaveBeenCalled();
  });

  it("explains rate limiting without details", async () => {
    auth.signInWithPassword.mockResolvedValue({
      error: { code: "over_request_rate_limit", status: 429 },
    });
    vi.spyOn(console, "error").mockImplementation(() => {});
    const state = await signIn("me@example.com", "secret");
    expect(state).toEqual({
      email: "me@example.com",
      error: "Too many attempts. Wait a few minutes and try again.",
    });
  });
});
