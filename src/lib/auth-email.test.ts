import { beforeEach, describe, expect, it, vi } from "vitest";
import { resendSignupConfirmation, signInWithGoogle, signUpWithEmail } from "./auth-email";

const { signInWithOAuth, signUp, resend } = vi.hoisted(() => ({
  signInWithOAuth: vi.fn(),
  signUp: vi.fn(),
  resend: vi.fn(),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { signInWithOAuth, signUp, resend } },
}));

describe("account authentication", () => {
  beforeEach(() => {
    signInWithOAuth.mockReset();
    signUp.mockReset();
    resend.mockReset();
  });

  it("uses Google only as OAuth login", async () => {
    signInWithOAuth.mockResolvedValue({
      data: { url: "https://accounts.google.test" },
      error: null,
    });

    await signInWithGoogle("https://example.test/dashboard");

    expect(signInWithOAuth).toHaveBeenCalledWith({
      provider: "google",
      options: { redirectTo: "https://example.test/dashboard" },
    });
  });

  it("registers the supplied email with the app callback URL", async () => {
    signUp.mockResolvedValue({ data: { session: null }, error: null });

    await signUpWithEmail(
      "person@example.com",
      "not-a-real-password",
      "Ada",
      "Lovelace",
      "https://example.test/auth",
    );

    expect(signUp).toHaveBeenCalledWith({
      email: "person@example.com",
      password: "not-a-real-password",
      options: {
        emailRedirectTo: "https://example.test/auth",
        data: { first_name: "Ada", last_name: "Lovelace", full_name: "Ada Lovelace" },
      },
    });
  });

  it("requests another signup confirmation for the pending email", async () => {
    resend.mockResolvedValue({ error: null });

    await resendSignupConfirmation("person@example.com");

    expect(resend).toHaveBeenCalledWith({ type: "signup", email: "person@example.com" });
  });
});
