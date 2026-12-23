import { supabase } from "@/integrations/supabase/client";

export function signInWithGoogle(redirectTo: string) {
  return supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo },
  });
}

export function signUpWithEmail(
  email: string,
  password: string,
  firstName: string,
  lastName: string,
  emailRedirectTo: string,
) {
  const first = firstName.trim();
  const last = lastName.trim();
  return supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo,
      data: {
        first_name: first,
        last_name: last,
        full_name: `${first} ${last}`,
      },
    },
  });
}

export function resendSignupConfirmation(email: string) {
  return supabase.auth.resend({ type: "signup", email });
}
