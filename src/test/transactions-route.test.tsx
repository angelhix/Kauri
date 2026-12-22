import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Transactions } from "@/routes/_authenticated/transactions";

const { deleteEq } = vi.hoisted(() => ({ deleteEq: vi.fn() }));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ delete: () => ({ eq: deleteEq }) }) },
}));
vi.mock("@/hooks/use-transactions", () => ({
  transactionQueryKey: ["transactions"],
  demoTxQuery: { queryKey: ["demo-transactions"] },
  useTransactions: () => [
    {
      id: "tx-1",
      portfolio_id: "portfolio-1",
      trade_date: "2026-12-01",
      kind: "achat",
      symbol: "SNTS",
      description: "Achat de test",
      quantity: 1,
      price: 100,
      target_price: 120,
      fees: 0,
      amount: 0,
    },
  ],
}));
vi.mock("@/hooks/demo-context", () => ({ useDemo: () => false }));
vi.mock("@/hooks/use-portfolios", () => ({
  usePortfolios: () => ({ selectedPortfolioId: "portfolio-1" }),
  usePortfolioMembers: () => [],
}));
vi.mock("@/hooks/use-proposals", () => ({
  approvalsQuery: { queryKey: ["approvals"] },
  demoApprovalsQuery: { queryKey: ["demo-approvals"] },
  demoProposalsQuery: { queryKey: ["demo-proposals"] },
  proposalsQuery: { queryKey: ["proposals"] },
}));

describe("Transaction deletion", () => {
  beforeEach(() => {
    deleteEq.mockReset();
  });

  it("shows a database error and keeps the transaction visible when deletion fails", async () => {
    deleteEq.mockResolvedValue({ error: new Error("Permission denied") });
    render(
      <QueryClientProvider client={new QueryClient()}>
        <Transactions />
      </QueryClientProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Supprimer" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Permission denied");
    expect(screen.getByRole("table")).toHaveTextContent("SNTS");
  });
});
