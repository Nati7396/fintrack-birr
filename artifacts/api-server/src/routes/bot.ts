import { Router, type IRouter } from "express";
import { Telegraf } from "telegraf";
import { logger } from "../lib/logger";

const router: IRouter = Router();

const token = process.env.BOT_TOKEN;
if (!token) {
  logger.warn("BOT_TOKEN not set — Telegram bot will not start");
} else {
  const bot = new Telegraf(token);

  const domain = process.env.REPLIT_DOMAINS?.split(",")[0];
  const miniAppUrl = domain ? `https://${domain}/` : null;

  bot.start(async (ctx) => {
    const firstName = ctx.from?.first_name ?? "there";
    await ctx.reply(
      `Hello ${firstName}! Track your finances in Ethiopian Birr with FinTrack ብር.`,
      miniAppUrl
        ? {
            reply_markup: {
              inline_keyboard: [
                [
                  {
                    text: "Open FinTrack ብር",
                    web_app: { url: miniAppUrl },
                  },
                ],
              ],
            },
          }
        : undefined
    );
  });

  bot.command("summary", async (ctx) => {
    try {
      const now = new Date();
      const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
      const { db, incomeTable, expensesTable, budgetTable } = await import("@workspace/db");
      const { eq, sql } = await import("drizzle-orm");

      const [incRow] = await db
        .select({ total: sql<string>`COALESCE(SUM(${incomeTable.amount}), 0)` })
        .from(incomeTable)
        .where(eq(incomeTable.month, month));

      const [expRow] = await db
        .select({ total: sql<string>`COALESCE(SUM(${expensesTable.amount}), 0)` })
        .from(expensesTable)
        .where(eq(expensesTable.month, month));

      const [budget] = await db
        .select()
        .from(budgetTable)
        .where(eq(budgetTable.month, month))
        .limit(1);

      const totalIncome = Number(incRow?.total ?? 0);
      const totalSpent = Number(expRow?.total ?? 0);
      const balance = totalIncome - totalSpent;
      const budgetLimit = budget ? Number(budget.monthlyLimit) : null;
      const pct = budgetLimit && budgetLimit > 0 ? ((totalSpent / budgetLimit) * 100).toFixed(1) : null;

      const fmt = (n: number) => `ብር ${n.toLocaleString("en-ET", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

      let msg = `*Monthly Summary — ${month}*\n\n`;
      msg += `Income: ${fmt(totalIncome)}\n`;
      msg += `Spent: ${fmt(totalSpent)}\n`;
      msg += `Balance: ${fmt(balance)}\n`;
      if (budgetLimit) {
        msg += `\nBudget: ${fmt(budgetLimit)}\n`;
        msg += `Used: ${pct}%${Number(pct) >= 80 ? " ⚠️" : ""}`;
      }

      await ctx.replyWithMarkdown(msg);
    } catch (err) {
      logger.error({ err }, "Failed to fetch summary for bot command");
      await ctx.reply("Could not fetch summary right now. Try again later.");
    }
  });

  if (domain) {
    const webhookPath = `/api/bot/webhook`;
    const webhookUrl = `https://${domain}${webhookPath}`;

    bot.telegram.setWebhook(webhookUrl)
      .then(() => logger.info({ webhookUrl }, "Telegram webhook set"))
      .catch((err) => logger.error({ err }, "Failed to set Telegram webhook"));

    router.post("/bot/webhook", (req, res) => {
      bot.handleUpdate(req.body, res);
    });
  } else {
    logger.warn("REPLIT_DOMAINS not set — using polling instead of webhooks");
    bot.launch().then(() => logger.info("Bot started with polling")).catch((err) => {
      logger.error({ err }, "Bot polling failed to start");
    });
    process.once("SIGINT", () => bot.stop("SIGINT"));
    process.once("SIGTERM", () => bot.stop("SIGTERM"));
  }
}

export default router;
