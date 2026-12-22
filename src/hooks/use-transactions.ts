import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useDemo } from "./demo-context";
import { readDemoTransactions, type DemoTransaction } from "@/lib/demo";
import { usePortfolios } from "./use-portfolios";
export const transactionQueryKey = ["transactions"] as const;
export const demoTxQuery = queryOptions({
  queryKey: ["demo-transactions"],
  queryFn: async () => readDemoTransactions(),
});
export const txQuery = (portfolioId: string | null) => queryOptions({
  queryKey: [...transactionQueryKey, portfolioId],
  queryFn: async (): Promise<DemoTransaction[]> => {
    if (!portfolioId) return [];
    const { data, error } = await supabase
      .from("transactions")
      .select("*")
      .eq("portfolio_id", portfolioId)
      .order("trade_date", { ascending: true });
    if (error) throw error;
    return data;
  },
});
export const useTransactions = () => {
  const demo = useDemo();
  const { selectedPortfolioId } = usePortfolios();
  const transactions = useSuspenseQuery(demo ? demoTxQuery : txQuery(selectedPortfolioId)).data;
  return transactions.filter((t) => t.portfolio_id === selectedPortfolioId);
};
