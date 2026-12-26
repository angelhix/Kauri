import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { resendSignupConfirmation, signInWithGoogle, signUpWithEmail } from "@/lib/auth-email";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>) =>
    typeof search["next"] === "string" &&
    search["next"].startsWith("/") &&
    !search["next"].startsWith("//")
      ? { next: search["next"] }
      : {},
  head: () => ({
    meta: [
      { title: "Connexion — Kora Bourse" },
      { name: "description", content: "Connecte-toi ou crée ton compte Kora Bourse." },
      { property: "og:title", content: "Connexion — Kora Bourse" },
      { property: "og:description", content: "Accède à ton suivi de portefeuille BRVM." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { next = "/dashboard" } = Route.useSearch();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (next === "/dashboard") return;
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) window.location.assign(next);
    });
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN") window.location.assign(next);
    });
    return () => data.subscription.unsubscribe();
  }, [next]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      if (mode === "in") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) setMsg("Email ou mot de passe incorrect.");
        else if (next === "/dashboard") navigate({ to: "/dashboard" });
        else window.location.assign(next);
      } else {
        const { data, error } = await signUpWithEmail(
          email,
          password,
          firstName,
          lastName,
          window.location.origin + next,
        );
        if (error) {
          setMsg(error.message);
        } else if (data.session) {
          if (next === "/dashboard") navigate({ to: "/dashboard" });
          else window.location.assign(next);
        } else {
          setConfirmationEmail(email);
          setMsg(
            "Compte créé. Vérifie ta boîte de réception et les courriers indésirables pour confirmer ton adresse.",
          );
        }
      }
    } catch {
      setMsg(
        mode === "in"
          ? "Connexion impossible. Réessaie dans quelques instants."
          : "Inscription impossible. Réessaie dans quelques instants.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function resendConfirmation() {
    const targetEmail = confirmationEmail ?? email.trim();
    if (!targetEmail) return;
    setBusy(true);
    setMsg(null);
    try {
      const { error } = await resendSignupConfirmation(targetEmail);
      if (error) setMsg(error.message);
      else {
        setConfirmationEmail(targetEmail);
        setMsg(
          `Un nouvel e-mail de confirmation a été demandé pour ${targetEmail}. Vérifie aussi les courriers indésirables.`,
        );
      }
    } catch {
      setMsg("Renvoi impossible. Réessaie dans quelques instants.");
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    setBusy(true);
    setMsg(null);
    try {
      const { data, error } = await signInWithGoogle(window.location.origin + next);
      if (error) {
        setMsg(
          error.message
            ? `Connexion Google impossible : ${error.message}`
            : "Connexion Google impossible. Vérifie que le fournisseur est configuré.",
        );
      } else if (data?.url) {
        window.location.assign(data.url);
      }
    } catch (error) {
      setMsg(
        error instanceof Error
          ? `Connexion Google impossible : ${error.message}`
          : "Connexion Google impossible. Réessaie dans quelques instants.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm rounded-3xl border border-border bg-card p-8 shadow-xl">
        <Link to="/" className="font-display text-xl font-bold">
          kora<span className="text-primary">.</span>bourse
        </Link>
        <h1 className="mt-6 font-display text-3xl font-bold">
          {mode === "in" ? "Bon retour" : "Crée ton compte"}
        </h1>
        {next !== "/dashboard" && (
          <p className="mt-3 text-sm text-muted-foreground">
            Connecte-toi pour accepter l’invitation et rejoindre le portefeuille.
          </p>
        )}
        {mode === "in" && (
          <Button asChild className="mt-6 w-full">
            <Link to="/demo/dashboard">Voir la démo sans inscription</Link>
          </Button>
        )}
        {mode === "in" && (
          <button
            type="button"
            disabled={busy}
            onClick={google}
            className="mt-6 flex w-full items-center justify-center gap-2.5 rounded-full border border-[#747775] bg-[#FFFFFF] px-3 py-2.5 text-sm font-medium text-[#1F1F1F] disabled:opacity-60"
          >
            Continuer avec Google
          </button>
        )}
        {mode === "in" && (
          <div className="my-5 text-center text-xs text-muted-foreground">ou par email</div>
        )}
        <form onSubmit={submit} className="space-y-3">
          {mode === "up" && (
            <>
              <input
                required
                maxLength={80}
                autoComplete="given-name"
                placeholder="Prénom"
                aria-label="Prénom"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full rounded-xl border border-input bg-background px-4 py-2.5"
              />
              <input
                required
                maxLength={80}
                autoComplete="family-name"
                placeholder="Nom"
                aria-label="Nom"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full rounded-xl border border-input bg-background px-4 py-2.5"
              />
            </>
          )}
          <input
            required
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setConfirmationEmail(null);
            }}
            className="w-full rounded-xl border border-input bg-background px-4 py-2.5"
          />
          <input
            required
            minLength={6}
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-input bg-background px-4 py-2.5"
          />
          <button
            disabled={busy}
            className="w-full rounded-full bg-primary py-2.5 font-semibold text-primary-foreground disabled:opacity-60"
          >
            {mode === "in" ? "Se connecter" : "S'inscrire"}
          </button>
        </form>
        {msg && (
          <p role="status" className="mt-4 text-sm text-muted-foreground">
            {msg}
          </p>
        )}
        {mode === "up" && (
          <Button
            type="button"
            variant="outline"
            disabled={busy || !email.trim()}
            onClick={resendConfirmation}
            className="mt-3 w-full"
          >
            Renvoyer l’e-mail de confirmation
          </Button>
        )}
        <button
          onClick={() => {
            setMode(mode === "in" ? "up" : "in");
            setMsg(null);
            setConfirmationEmail(null);
          }}
          className="mt-5 text-sm text-primary"
        >
          {mode === "in" ? "Pas encore de compte ? Inscris-toi" : "Déjà inscrit ? Connecte-toi"}
        </button>
      </div>
    </div>
  );
}
