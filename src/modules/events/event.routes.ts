import { Router } from "express";
import {
  manualTriggerController,
  triggerEventController,
} from "./event.controller";

const router = Router();

router.post("/events", triggerEventController);
router.post("/triggers/manual", manualTriggerController);

export default router;