import { beforeEach, describe, expect, it, vi } from "vitest";
import { txQuery } from "./use-transactions";

const { from, select, eq, order } = vi.hoisted(() => ({
  from: vi.fn(),
  select: vi.fn(),
  eq: vi.fn(),
  order: vi.fn(),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from },
}));

describe("transactions query", () => {
  beforeEach(() => {
    from.mockReset();
    select.mockReset();
    eq.mockReset();
    order.mockReset();
    from.mockReturnValue({ select });
    select.mockReturnValue({ eq });
    eq.mockReturnValue({ order });
    order.mockResolvedValue({ data: [], error: null });
  });

  it("scopes the database request to the selected portfolio", async () => {
    const query = txQuery("portfolio-123");
    await query.queryFn?.({} as never);

    expect(from).toHaveBeenCalledWith("transactions");
    expect(select).toHaveBeenCalledWith("*");
    expect(eq).toHaveBeenCalledWith("portfolio_id", "portfolio-123");
    expect(order).toHaveBeenCalledWith("trade_date", { ascending: true });
    expect(query.queryKey).toEqual(["transactions", "portfolio-123"]);
  });

  it("skips the database request when there is no selected portfolio", async () => {
    const query = txQuery(null);
    await expect(query.queryFn?.({} as never)).resolves.toEqual([]);
    expect(from).not.toHaveBeenCalled();
  });
});
