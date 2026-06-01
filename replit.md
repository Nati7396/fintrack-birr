# FinTrack ብር — Telegram Mini App Finance Tracker

A personal finance tracker that runs as a Telegram Mini App. Track income, expenses, savings goals, and monthly budgets — all in Ethiopian Birr (ብር). The Telegram bot delivers weekly summaries and budget alerts.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, serves both REST API and Telegram bot webhook)
- `pnpm --filter @workspace/mini-app run dev` — run the Mini App frontend (Vite)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string (auto-set by Replit DB)
- Required secret: `BOT_TOKEN` — Telegram bot token from BotFather

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 + Telegraf (Telegram bot)
- DB: PostgreSQL + Drizzle ORM
- Frontend: React + Vite + Tailwind CSS + shadcn/ui + Recharts
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth)
- `lib/db/src/schema/` — Drizzle table definitions (income, expenses, budget, savings, recurring)
- `artifacts/api-server/src/routes/` — Express route handlers (income, expenses, budget, savings, recurring, summary, bot)
- `artifacts/mini-app/src/` — React frontend (pages: Dashboard, Income, Expenses, Savings, More → Budget/Recurring/History/Categories)

## Architecture decisions

- **Webhook-first bot**: The Telegraf bot uses webhooks (`/api/bot/webhook`) when `REPLIT_DOMAINS` is set, falls back to polling in dev without the domain.
- **Contract-first API**: All endpoints are defined in OpenAPI first; React Query hooks and Zod schemas are generated from the spec.
- **LocalStorage-free**: All data is persisted in PostgreSQL via the API — no localStorage.
- **Telegram theme integration**: The Mini App reads `window.Telegram.WebApp.themeParams` on mount and applies Telegram's theme colors as CSS variables.
- **Month-scoped queries**: Income and expenses are scoped by `YYYY-MM` month string; defaults to current month.

## Product

- **Dashboard**: Balance, income vs spent summary, budget progress bar (warns at 80%), quick-add buttons
- **Income**: Add/delete income sources with label and amount
- **Expenses**: Add/delete expenses by category with monthly view
- **Savings Goals**: Progress bars, estimated completion date, add funds
- **Budget**: Set monthly limit, see % used with color-coded warning
- **Recurring Expenses**: Define repeating bills (rent, subscriptions) by day-of-month
- **History**: 6-month bar chart comparing income vs spending
- **Categories**: Donut chart of spending by category
- **Bot commands**: `/start` opens the Mini App; `/summary` sends monthly summary text

## Setup Guide (BotFather + Mini App URL)

1. **Create a bot**: Open Telegram → @BotFather → `/newbot` → follow prompts → copy the bot token
2. **Add token to Replit**: Go to Secrets → add `BOT_TOKEN` with the token value
3. **Deploy the app**: Click "Deploy" in Replit — your app gets a stable `*.replit.app` URL
4. **Register the Mini App**: In BotFather → `/newapp` → select your bot → set the Web App URL to `https://<your-replit-app>.replit.app/`
5. **Set Menu Button** (optional): BotFather → `/setmenubutton` → select bot → set URL to the same Mini App URL
6. **Test**: Open your bot in Telegram → send `/start` → tap "Open FinTrack ብር"

## Webhook

When deployed, the bot automatically registers its webhook at:
`https://<your-domain>/api/bot/webhook`

No manual webhook setup needed — it registers on server startup using `REPLIT_DOMAINS`.

## User preferences

- All amounts in Ethiopian Birr — display as "ብር" throughout
- Mobile-first UI (runs inside Telegram WebApp)
- No emojis in the UI

## Gotchas

- Run `pnpm --filter @workspace/db run push` after any schema change in `lib/db/src/schema/`
- Run `pnpm --filter @workspace/api-spec run codegen` after any change to `lib/api-spec/openapi.yaml`
- The bot uses polling in development (no `REPLIT_DOMAINS`), webhooks in production
- The Mini App frontend must be deployed (not just running in dev) for Telegram to load it inside the chat

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
