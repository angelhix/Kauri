import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Plus } from "lucide-react";
import { useTransactions } from "@/hooks/use-transactions";
import { computePortfolio } from "@/lib/portfolio";
import { useDemo } from "@/hooks/demo-context";
import { fcfa, pct } from "@/lib/market";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Tableau de bord — Kora Bourse" }, { name: "description", content: "Vue d'ensemble de ton portefeuille BRVM." }, { property: "og:title", content: "Tableau de bord — Kora Bourse" }, { property: "og:description", content: "Suivi de portefeuille BRVM avec Kora Bourse." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Dashboard,
});

function Stat({ label, value, tone, className = "" }: { label: string; value: string; tone?: "gain" | "loss" | undefined; className?: string }) {
  return <div className={`min-w-0 rounded-xl border border-border bg-card p-4 sm:p-5 ${className}`}><p className="text-sm text-muted-foreground">{label}</p><p className={`mt-2 break-words font-display text-xl font-bold sm:text-2xl ${tone === "gain" ? "text-gain" : tone === "loss" ? "text-destructive" : ""}`}>{value}</p></div>;
}

export function Dashboard() {
  const demo = useDemo();
  const p = computePortfolio(useTransactions());
  const tone = (n: number) => (n > 0 ? "gain" : n < 0 ? "loss" : undefined);
  const top = [...p.positions].sort((a, b) => b.gain / b.cost - a.gain / a.cost).slice(0, 5);
  const portfolioPath = demo ? "/demo/portefeuille" : "/portefeuille";
  const transactionPath = demo ? "/demo/transactions" : "/transactions";
  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">Tableau de bord</h1>
        <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2 sm:flex">
          <Button asChild className="w-full sm:w-auto"><Link to={transactionPath}><Plus />Nouvelle opération</Link></Button>
          <Button variant="outline" asChild className="w-full sm:w-auto"><Link to={portfolioPath}>Portefeuille<ArrowUpRight /></Link></Button>
        </div>
      </div>
      {p.positions.length === 0 && p.cash === 0 ? (
        <div className="rounded-3xl border border-dashed border-border p-10 text-center">
          <p className="text-muted-foreground">Aucune opération pour l'instant.</p>
          <Link to={transactionPath} className="mt-4 inline-block rounded-full bg-primary px-5 py-2 font-semibold text-primary-foreground">Ajouter ma première opération</Link>
        </div>
      ) : (<>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
          <Stat label="Valeur totale" value={fcfa(p.total)} className="col-span-2 sm:col-span-1" />
          <Stat label="Gain total" value={fcfa(p.totalGain)} tone={tone(p.totalGain)} />
          <Stat label="Rentabilité réelle" value={pct(p.returnPct)} tone={tone(p.returnPct)} />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          <Stat label="Actions" value={fcfa(p.stocksValue)} />
          <Stat label="Trésorerie" value={fcfa(p.cash)} />
          <Stat label="Dividendes reçus" value={fcfa(p.dividends)} />
          <Stat label="Frais payés" value={fcfa(p.fees)} />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-semibold">Meilleures lignes</h2>
            <ul className="mt-4 space-y-2">{top.map((x) => <li key={x.symbol} className="flex justify-between text-sm"><b>{x.symbol}</b><span className={x.gain >= 0 ? "text-gain" : "text-destructive"}>{pct((x.gain / x.cost) * 100)}</span></li>)}</ul>
          </div>
          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-semibold">Répartition par secteur</h2>
            <ul className="mt-4 space-y-3">{p.sectors.map(([s, v]) => { const w = p.stocksValue ? (v / p.stocksValue) * 100 : 0; return (
              <li key={s} className="text-sm"><div className="flex justify-between"><span>{s}</span><span>{w.toFixed(1)} %</span></div><div className="mt-1 h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-primary" style={{ width: `${w}%` }} /></div></li>); })}</ul>
          </div>
        </div>
      </>)}
    </div>
  );
}
