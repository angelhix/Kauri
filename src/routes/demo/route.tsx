import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { useState } from "react";
import { Menu } from "lucide-react";
import { DemoContext } from "@/hooks/demo-context";
import { Button } from "@/components/ui/button";
import { PortfolioProvider } from "@/hooks/use-portfolios";
import { PortfolioSwitcher } from "@/components/PortfolioSwitcher";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export const Route = createFileRoute("/demo")({
  ssr: false,
  component: DemoLayout,
});

function DemoLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const demoLinks = [
    ["/demo/dashboard", "Tableau de bord"],
    ["/demo/portefeuille", "Portefeuille"],
    ["/demo/transactions", "Transactions"],
    ["/demo/propositions", "Propositions"],
    ["/demo/portefeuilles", "Portefeuilles"],
    ["/marche", "Marché"],
  ] as const;
  return <DemoContext.Provider value={true}>
    <PortfolioProvider>
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <Link to="/" className="font-display text-xl font-bold">kora<span className="text-primary">.</span>bourse</Link>
          <nav className="hidden flex-1 items-center justify-center gap-1 xl:flex" aria-label="Navigation de démonstration">
            {demoLinks.map(([to, label]) => (
              <Link key={to} to={to} className="rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground" activeProps={{ className: "rounded-md bg-muted px-3 py-2 text-sm font-semibold text-foreground" }}>{label}</Link>
            ))}
          </nav>
          <Button variant="outline" className="ml-auto hidden xl:inline-flex" asChild><Link to="/auth">Quitter la démo</Link></Button>
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="ml-auto xl:hidden" aria-label="Ouvrir la navigation"><Menu /></Button>
            </SheetTrigger>
            <SheetContent className="flex flex-col gap-6">
              <SheetHeader className="text-left">
                <SheetTitle>kora.bourse</SheetTitle>
                <SheetDescription>Démo · Données fictives · Sans compte</SheetDescription>
              </SheetHeader>
              <nav className="flex flex-col gap-1" aria-label="Navigation de démonstration">
                {demoLinks.map(([to, label]) => (
                  <Link key={to} to={to} onClick={() => setMenuOpen(false)} className="rounded-md px-3 py-2.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground" activeProps={{ className: "rounded-md bg-muted px-3 py-2.5 text-sm font-semibold text-foreground" }}>{label}</Link>
                ))}
              </nav>
              <Button variant="outline" className="mt-auto" asChild><Link to="/auth" onClick={() => setMenuOpen(false)}>Quitter la démo</Link></Button>
            </SheetContent>
          </Sheet>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <p className="mb-6 border-l-2 border-primary pl-3 text-sm text-muted-foreground">Démo · Données fictives · Sans compte</p>
        <div className="mb-8"><PortfolioSwitcher /></div>
        <Outlet />
      </main>
    </div>
    </PortfolioProvider>
  </DemoContext.Provider>;
}