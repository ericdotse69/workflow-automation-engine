import { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { triggerEvent } from "./event.service";
import { validateTriggerEventInput } from "./event.validation";

export async function triggerEventController(req: Request, res: Response) {
  try {
    const input = validateTriggerEventInput(req.body);
    const result = await triggerEvent(input);

    return res.status(200).json({
      status: "success",
      message: "Event accepted for async processing",
      data: result,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to process event";

    return res.status(400).json({
      status: "error",
      message,
    });
  }
}

export async function manualTriggerController(req: Request, res: Response) {
  try {
    const payload =
      req.body &&
      typeof req.body === "object" &&
      !Array.isArray(req.body)
        ? (req.body as Prisma.InputJsonObject)
        : {};

    const result = await triggerEvent({
      type: "manual.trigger",
      payload,
    });

    return res.status(200).json({
      status: "success",
     message: "Manual trigger accepted for async processing",
      data: result,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to process manual trigger";

    return res.status(400).json({
      status: "error",
      message,
    });
  }
}