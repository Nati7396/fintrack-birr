import { Router, type IRouter } from "express";
import { db, recurringExpensesTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import {
  ListRecurringResponse,
  CreateRecurringBody,
  DeleteRecurringParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/recurring", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(recurringExpensesTable)
    .orderBy(desc(recurringExpensesTable.createdAt));
  res.json(ListRecurringResponse.parse(rows.map(r => ({
    ...r,
    amount: Number(r.amount),
    createdAt: r.createdAt.toISOString(),
  }))));
});

router.post("/recurring", async (req, res): Promise<void> => {
  const parsed = CreateRecurringBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [row] = await db
    .insert(recurringExpensesTable)
    .values({
      label: parsed.data.label,
      amount: String(parsed.data.amount),
      category: parsed.data.category,
      dayOfMonth: parsed.data.dayOfMonth,
      isActive: true,
    })
    .returning();
  res.status(201).json({
    ...row,
    amount: Number(row.amount),
    createdAt: row.createdAt.toISOString(),
  });
});

router.delete("/recurring/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteRecurringParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(recurringExpensesTable).where(eq(recurringExpensesTable.id, params.data.id));
  res.sendStatus(204);
});

export default router;
