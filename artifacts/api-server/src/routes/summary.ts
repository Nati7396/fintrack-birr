import { Router, type IRouter } from "express";
import { db, incomeTable, expensesTable, budgetTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";
import {
  GetMonthlySummaryQueryParams,
  GetMonthlySummaryResponse,
  GetCategorySummaryQueryParams,
  GetCategorySummaryResponse,
  GetMonthlyHistoryQueryParams,
  GetMonthlyHistoryResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function currentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function pastMonths(n: number): string[] {
  const months: string[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }
  return months;
}

router.get("/summary/monthly", async (req, res): Promise<void> => {
  const query = GetMonthlySummaryQueryParams.safeParse(req.query);
  const month = (query.success && query.data.month) ? query.data.month : currentMonth();

  const [incomeSum] = await db
    .select({ total: sql<string>`COALESCE(SUM(${incomeTable.amount}), 0)` })
    .from(incomeTable)
    .where(eq(incomeTable.month, month));

  const [expenseSum] = await db
    .select({ total: sql<string>`COALESCE(SUM(${expensesTable.amount}), 0)` })
    .from(expensesTable)
    .where(eq(expensesTable.month, month));

  const [budget] = await db
    .select()
    .from(budgetTable)
    .where(eq(budgetTable.month, month))
    .limit(1);

  const totalIncome = Number(incomeSum?.total ?? 0);
  const totalSpent = Number(expenseSum?.total ?? 0);
  const balance = totalIncome - totalSpent;
  const budgetLimit = budget ? Number(budget.monthlyLimit) : null;
  const budgetUsedPercent = budgetLimit && budgetLimit > 0 ? (totalSpent / budgetLimit) * 100 : null;
  const budgetWarning = budgetUsedPercent != null && budgetUsedPercent >= 80;

  res.json(GetMonthlySummaryResponse.parse({
    month,
    totalIncome,
    totalSpent,
    balance,
    budgetLimit,
    budgetUsedPercent,
    budgetWarning,
  }));
});

router.get("/summary/categories", async (req, res): Promise<void> => {
  const query = GetCategorySummaryQueryParams.safeParse(req.query);
  const month = (query.success && query.data.month) ? query.data.month : currentMonth();

  const rows = await db
    .select({
      category: expensesTable.category,
      total: sql<string>`SUM(${expensesTable.amount})`,
      count: sql<string>`COUNT(*)`,
    })
    .from(expensesTable)
    .where(eq(expensesTable.month, month))
    .groupBy(expensesTable.category);

  const grandTotal = rows.reduce((sum, r) => sum + Number(r.total), 0);

  res.json(GetCategorySummaryResponse.parse(rows.map(r => ({
    category: r.category,
    total: Number(r.total),
    count: Number(r.count),
    percent: grandTotal > 0 ? (Number(r.total) / grandTotal) * 100 : 0,
  }))));
});

router.get("/summary/history", async (req, res): Promise<void> => {
  const query = GetMonthlyHistoryQueryParams.safeParse(req.query);
  const n = (query.success && query.data.months) ? query.data.months : 6;
  const months = pastMonths(n);

  const history = await Promise.all(months.map(async (month) => {
    const [inc] = await db
      .select({ total: sql<string>`COALESCE(SUM(${incomeTable.amount}), 0)` })
      .from(incomeTable)
      .where(eq(incomeTable.month, month));

    const [exp] = await db
      .select({ total: sql<string>`COALESCE(SUM(${expensesTable.amount}), 0)` })
      .from(expensesTable)
      .where(eq(expensesTable.month, month));

    const totalIncome = Number(inc?.total ?? 0);
    const totalSpent = Number(exp?.total ?? 0);
    return { month, totalIncome, totalSpent, balance: totalIncome - totalSpent };
  }));

  res.json(GetMonthlyHistoryResponse.parse(history));
});

export default router;
