import { describe, expect, it } from "vitest";
import { buildFinancialSummary, getMonthRange } from "@/lib/orders";

describe("resumo financeiro do painel", () => {
  it("considera totais aprovados e converte agregados vazios em zero", () => {
    expect(buildFinancialSummary({ total_revenue: 14400, photos_sold: 12 }, { monthly_revenue: 2400 }, 4)).toEqual({
      totalRevenueCents: 14400,
      monthlyRevenueCents: 2400,
      salesCount: 4,
      photosSold: 12,
    });
    expect(buildFinancialSummary(null, null, 0)).toEqual({
      totalRevenueCents: 0,
      monthlyRevenueCents: 0,
      salesCount: 0,
      photosSold: 0,
    });
  });

  it("delimita o mês atual sem incluir o mês seguinte", () => {
    const range = getMonthRange(new Date(2026, 11, 27, 15));
    expect(range.start).toBe(new Date(2026, 11, 1).toISOString());
    expect(range.end).toBe(new Date(2027, 0, 1).toISOString());
  });
});
