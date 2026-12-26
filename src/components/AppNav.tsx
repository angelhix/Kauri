import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Menu } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const links = [
  { to: "/dashboard", label: "Tableau de bord" },
  { to: "/portefeuille", label: "Portefeuille" },
  { to: "/transactions", label: "Transactions" },
  { to: "/propositions", label: "Propositions" },
  { to: "/portefeuilles", label: "Portefeuilles" },
  { to: "/marche", label: "Marché" },
] as const;

export function AppNav() {
  const [signedIn, setSignedIn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const qc = useQueryClient();
  const navigate = useNavigate();
  const visibleLinks = signedIn
    ? [...links, { to: "/profil", label: "Profil" }]
    : links;
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSignedIn(!!s));
    return () => data.subscription.unsubscribe();
  }, []);
  async function signOut() {
    setMenuOpen(false);
    await qc.cancelQueries(); qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }
  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link to="/" className="font-display text-xl font-bold">kora<span className="text-primary">.</span>bourse</Link>
        <nav className="hidden flex-1 items-center justify-center gap-1 text-sm xl:flex">
          {visibleLinks.map((l) => (
            <Link key={l.to} to={l.to} className="rounded-full px-3 py-1.5 text-muted-foreground hover:bg-muted" activeProps={{ className: "rounded-full px-3 py-1.5 bg-muted font-semibold text-foreground" }}>{l.label}</Link>
          ))}
        </nav>
        <div className="ml-auto hidden items-center gap-2 xl:flex">
          {signedIn ? (
            <Button variant="outline" onClick={signOut}>Déconnexion</Button>
          ) : (
            <><Button variant="outline" asChild><Link to="/demo/dashboard">Démo</Link></Button><Button asChild><Link to="/auth">Connexion</Link></Button></>
          )}
        </div>
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="ml-auto xl:hidden" aria-label="Ouvrir la navigation"><Menu /></Button>
          </SheetTrigger>
          <SheetContent className="flex flex-col gap-6">
            <SheetHeader className="text-left">
              <SheetTitle>kora.bourse</SheetTitle>
              <SheetDescription>Suivi de portefeuille BRVM</SheetDescription>
            </SheetHeader>
            <nav className="flex flex-col gap-1" aria-label="Navigation principale">
              {visibleLinks.map((l) => (
                <Link key={l.to} to={l.to} onClick={() => setMenuOpen(false)} className="rounded-md px-3 py-2.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground" activeProps={{ className: "rounded-md bg-muted px-3 py-2.5 text-sm font-semibold text-foreground" }}>{l.label}</Link>
              ))}
            </nav>
            <div className="mt-auto flex flex-col gap-2">
              {signedIn ? (
                <Button variant="outline" onClick={signOut}>Déconnexion</Button>
              ) : (
                <><Button variant="outline" asChild><Link to="/demo/dashboard" onClick={() => setMenuOpen(false)}>Voir la démo</Link></Button><Button asChild><Link to="/auth" onClick={() => setMenuOpen(false)}>Connexion</Link></Button></>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
