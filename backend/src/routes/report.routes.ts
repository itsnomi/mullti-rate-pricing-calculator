import { Router } from "express";

import { getSummaryReport } from "../controllers/report.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(authenticate);

router.get(
  "/summary",
  getSummaryReport,
);

export default router;