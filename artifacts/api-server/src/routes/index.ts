import { Router, type IRouter } from "express";
import healthRouter from "./health";
import incomeRouter from "./income";
import expensesRouter from "./expenses";
import budgetRouter from "./budget";
import savingsRouter from "./savings";
import recurringRouter from "./recurring";
import summaryRouter from "./summary";
import botRouter from "./bot";

const router: IRouter = Router();

router.use(healthRouter);
router.use(incomeRouter);
router.use(expensesRouter);
router.use(budgetRouter);
router.use(savingsRouter);
router.use(recurringRouter);
router.use(summaryRouter);
router.use(botRouter);

export default router;
