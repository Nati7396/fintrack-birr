import { Router, type IRouter } from "express";
import { db, incomeTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import {
  ListIncomeQueryParams,
  ListIncomeResponse,
  CreateIncomeBody,
  DeleteIncomeParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function currentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

router.get("/income", async (req, res): Promise<void> => {
  const query = ListIncomeQueryParams.safeParse(req.query);
  const month = (query.success && query.data.month) ? query.data.month : currentMonth();
  const rows = await db
    .select()
    .from(incomeTable)
    .where(eq(incomeTable.month, month))
    .orderBy(desc(incomeTable.createdAt));
  res.json(ListIncomeResponse.parse(rows.map(r => ({
    ...r,
    amount: Number(r.amount),
    createdAt: r.createdAt.toISOString(),
  }))));
});

router.post("/income", async (req, res): Promise<void> => {
  const parsed = CreateIncomeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const month = parsed.data.month ?? currentMonth();
  const [row] = await db
    .insert(incomeTable)
    .values({ label: parsed.data.label, amount: String(parsed.data.amount), month })
    .returning();
  res.status(201).json({
    ...row,
    amount: Number(row.amount),
    createdAt: row.createdAt.toISOString(),
  });
});

router.delete("/income/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteIncomeParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(incomeTable).where(eq(incomeTable.id, params.data.id));
  res.sendStatus(204);
});

export default router;
