import { Router, type IRouter } from "express";
import { db, savingsGoalsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import {
  ListSavingsResponse,
  CreateSavingsGoalBody,
  UpdateSavingsGoalParams,
  UpdateSavingsGoalBody,
  UpdateSavingsGoalResponse,
  DeleteSavingsGoalParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

function serializeGoal(row: typeof savingsGoalsTable.$inferSelect) {
  return {
    ...row,
    targetAmount: Number(row.targetAmount),
    savedAmount: Number(row.savedAmount),
    deadline: row.deadline ?? null,
    createdAt: row.createdAt.toISOString(),
  };
}

router.get("/savings", async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(savingsGoalsTable)
    .orderBy(desc(savingsGoalsTable.createdAt));
  res.json(ListSavingsResponse.parse(rows.map(serializeGoal)));
});

router.post("/savings", async (req, res): Promise<void> => {
  const parsed = CreateSavingsGoalBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [row] = await db
    .insert(savingsGoalsTable)
    .values({
      name: parsed.data.name,
      targetAmount: String(parsed.data.targetAmount),
      savedAmount: String(parsed.data.savedAmount ?? 0),
      deadline: parsed.data.deadline ?? null,
    })
    .returning();
  res.status(201).json(serializeGoal(row));
});

router.patch("/savings/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateSavingsGoalParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateSavingsGoalBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updates: Record<string, unknown> = {};
  if (parsed.data.name != null) updates.name = parsed.data.name;
  if (parsed.data.targetAmount != null) updates.targetAmount = String(parsed.data.targetAmount);
  if (parsed.data.savedAmount != null) updates.savedAmount = String(parsed.data.savedAmount);
  if (parsed.data.deadline != null) updates.deadline = parsed.data.deadline;

  const [row] = await db
    .update(savingsGoalsTable)
    .set(updates)
    .where(eq(savingsGoalsTable.id, params.data.id))
    .returning();

  if (!row) {
    res.status(404).json({ error: "Savings goal not found" });
    return;
  }
  res.json(UpdateSavingsGoalResponse.parse(serializeGoal(row)));
});

router.delete("/savings/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteSavingsGoalParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(savingsGoalsTable).where(eq(savingsGoalsTable.id, params.data.id));
  res.sendStatus(204);
});

export default router;
