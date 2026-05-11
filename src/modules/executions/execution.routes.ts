import { Router } from "express";
import {
  getExecutionByIdController,
  getExecutionsController,
  getWorkflowExecutionsController,
} from "./execution.controller";

const router = Router();

router.get("/executions", getExecutionsController);
router.get("/executions/:id", getExecutionByIdController);
router.get("/workflows/:id/executions", getWorkflowExecutionsController);

export default router;