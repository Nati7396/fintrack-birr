import { Router, type IRouter } from "express";
import { db, budgetTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  GetBudgetResponse,
  UpsertBudgetBody,
  UpsertBudgetResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function currentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

router.get("/budget", async (req, res): Promise<void> => {
  const month = currentMonth();
  const [row] = await db
    .select()
    .from(budgetTable)
    .where(eq(budgetTable.month, month))
    .limit(1);

  if (!row) {
    res.json(GetBudgetResponse.parse({ id: 0, monthlyLimit: 0, month }));
    return;
  }

  res.json(GetBudgetResponse.parse({
    ...row,
    monthlyLimit: Number(row.monthlyLimit),
  }));
});

router.put("/budget", async (req, res): Promise<void> => {
  const parsed = UpsertBudgetBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const month = parsed.data.month ?? currentMonth();

  const [existing] = await db
    .select()
    .from(budgetTable)
    .where(eq(budgetTable.month, month))
    .limit(1);

  let row;
  if (existing) {
    [row] = await db
      .update(budgetTable)
      .set({ monthlyLimit: String(parsed.data.monthlyLimit), updatedAt: new Date() })
      .where(eq(budgetTable.id, existing.id))
      .returning();
  } else {
    [row] = await db
      .insert(budgetTable)
      .values({ monthlyLimit: String(parsed.data.monthlyLimit), month })
      .returning();
  }

  res.json(UpsertBudgetResponse.parse({
    ...row,
    monthlyLimit: Number(row.monthlyLimit),
  }));
});

export default router;
