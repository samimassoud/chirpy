import { Router } from "express";
import { readinessHandler } from "src/handlers/healthHandler.js";

const router = Router();

router.get("/healthz", readinessHandler);

export default router;