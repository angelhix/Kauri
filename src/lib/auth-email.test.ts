import { beforeEach, describe, expect, it, vi } from "vitest";
import { resendSignupConfirmation, signUpWithEmail } from "./auth-email";

const { signUp, resend } = vi.hoisted(() => ({
  signUp: vi.fn(),
  resend: vi.fn(),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { signUp, resend } },
}));

describe("email account confirmation", () => {
  beforeEach(() => {
    signUp.mockReset();
    resend.mockReset();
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
