import { Router, type IRouter } from "express";
import { db, expensesTable } from "@workspace/db";
import { eq, desc, and } from "drizzle-orm";
import {
  ListExpensesQueryParams,
  ListExpensesResponse,
  CreateExpenseBody,
  DeleteExpenseParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function currentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

router.get("/expenses", async (req, res): Promise<void> => {
  const query = ListExpensesQueryParams.safeParse(req.query);
  const month = (query.success && query.data.month) ? query.data.month : currentMonth();
  const category = query.success ? query.data.category : null;

  const conditions = [eq(expensesTable.month, month)];
  if (category) conditions.push(eq(expensesTable.category, category));

  const rows = await db
    .select()
    .from(expensesTable)
    .where(and(...conditions))
    .orderBy(desc(expensesTable.createdAt));

  res.json(ListExpensesResponse.parse(rows.map(r => ({
    ...r,
    amount: Number(r.amount),
    createdAt: r.createdAt.toISOString(),
  }))));
});

router.post("/expenses", async (req, res): Promise<void> => {
  const parsed = CreateExpenseBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const month = parsed.data.month ?? currentMonth();
  const [row] = await db
    .insert(expensesTable)
    .values({
      label: parsed.data.label,
      amount: String(parsed.data.amount),
      category: parsed.data.category,
      month,
      isRecurring: parsed.data.isRecurring ?? false,
    })
    .returning();
  res.status(201).json({
    ...row,
    amount: Number(row.amount),
    createdAt: row.createdAt.toISOString(),
  });
});

router.delete("/expenses/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteExpenseParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(expensesTable).where(eq(expensesTable.id, params.data.id));
  res.sendStatus(204);
});

export default router;
