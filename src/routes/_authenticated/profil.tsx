import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/profil")({
  head: () => ({ meta: [{ title: "Profil — Kora Bourse" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(({ data, error }) => {
      if (!active) return;
      if (error) {
        setErrorMessage("Impossible de charger ton profil.");
      } else if (data.user) {
        const metadata = data.user.user_metadata;
        const fullName = typeof metadata.full_name === "string" ? metadata.full_name : "";
        const parts = fullName.split(/\s+/);
        setUser(data.user);
        setFirstName(
          typeof metadata.first_name === "string" ? metadata.first_name : (parts[0] ?? ""),
        );
        setLastName(
          typeof metadata.last_name === "string" ? metadata.last_name : parts.slice(1).join(" "),
        );
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const first = firstName.trim();
    const last = lastName.trim();
    if (!first || !last) {
      setErrorMessage("Renseigne ton prénom et ton nom.");
      setMessage(null);
      return;
    }

    setSaving(true);
    setMessage(null);
    setErrorMessage(null);
    try {
      const { data, error } = await supabase.auth.updateUser({
        data: { first_name: first, last_name: last, full_name: `${first} ${last}` },
      });
      if (error) {
        setErrorMessage("La mise à jour du profil a échoué. Réessaie.");
      } else {
        setUser(data.user);
        setFirstName(first);
        setLastName(last);
        setMessage("Ton profil a été mis à jour.");
      }
    } catch {
      setErrorMessage("La mise à jour du profil a échoué. Réessaie.");
    } finally {
      setSaving(false);
    }
  }

  const joinedAt = user?.created_at
    ? new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(new Date(user.created_at))
    : "—";

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header>
        <p className="text-sm font-semibold uppercase text-primary">Compte</p>
        <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">Profil</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Gère les informations associées à ton compte.
        </p>
      </header>

      {loading ? (
        <p role="status" className="text-sm text-muted-foreground">
          Chargement du profil…
        </p>
      ) : user ? (
        <div className="divide-y divide-border border-y border-border">
          <section className="py-6">
            <h2 className="text-base font-semibold">Informations personnelles</h2>
            <form onSubmit={saveProfile} className="mt-5 max-w-xl space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="first-name">Prénom</Label>
                  <Input
                    id="first-name"
                    autoComplete="given-name"
                    maxLength={80}
                    value={firstName}
                    onChange={(event) => setFirstName(event.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last-name">Nom</Label>
                  <Input
                    id="last-name"
                    autoComplete="family-name"
                    maxLength={80}
                    value={lastName}
                    onChange={(event) => setLastName(event.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Adresse e-mail</Label>
                <Input
                  id="email"
                  type="email"
                  value={user.email ?? ""}
                  readOnly
                  aria-describedby="email-note"
                />
                <p id="email-note" className="text-xs text-muted-foreground">
                  L’adresse e-mail n’est pas modifiable ici.
                </p>
              </div>
              {errorMessage && (
                <p role="alert" className="text-sm text-destructive">
                  {errorMessage}
                </p>
              )}
              {message && (
                <p role="status" className="text-sm text-gain">
                  {message}
                </p>
              )}
              <Button type="submit" disabled={saving}>
                {saving ? "Enregistrement…" : "Enregistrer"}
              </Button>
            </form>
          </section>
          <section className="flex flex-col gap-1 py-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold">Compte créé</h2>
              <p className="mt-1 text-sm text-muted-foreground">Depuis le {joinedAt}</p>
            </div>
            <p className="text-sm text-muted-foreground">
              {user.email_confirmed_at ? "E-mail confirmé" : "E-mail en attente de confirmation"}
            </p>
          </section>
        </div>
      ) : (
        <p role="alert" className="text-sm text-destructive">
          Aucun compte utilisateur n’a été trouvé.
        </p>
      )}
    </div>
  );
}
