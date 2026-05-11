import { Router } from "express";
import {
  createWorkflowController,
  getWorkflowByIdController,
  getWorkflowsController,
} from "./workflow.controller";

const router = Router();

router.post("/workflows", createWorkflowController);
router.get("/workflows", getWorkflowsController);
router.get("/workflows/:id", getWorkflowByIdController);

export default router;