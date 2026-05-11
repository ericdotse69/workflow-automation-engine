import { Request, Response } from "express";
import {
  createWorkflow,
  getWorkflowById,
  getWorkflows,
} from "./workflow.service";
import { validateCreateWorkflowInput } from "./workflow.validation";

export async function createWorkflowController(req: Request, res: Response) {
  try {
    const input = validateCreateWorkflowInput(req.body);

    const workflow = await createWorkflow(input);

    return res.status(201).json({
      status: "success",
      message: "Workflow created successfully",
      data: workflow,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create workflow";

    return res.status(400).json({
      status: "error",
      message,
    });
  }
}

export async function getWorkflowsController(_req: Request, res: Response) {
  try {
    const workflows = await getWorkflows();

    return res.status(200).json({
      status: "success",
      data: workflows,
    });
  } catch {
    return res.status(500).json({
      status: "error",
      message: "Failed to fetch workflows",
    });
  }
}

export async function getWorkflowByIdController(req: Request, res: Response) {
  try {
   const { id } = req.params;

if (!id || Array.isArray(id)) {
  return res.status(400).json({
    status: "error",
    message: "Invalid workflow ID",
  });
}

const workflow = await getWorkflowById(id);

    return res.status(200).json({
      status: "success",
      data: workflow,
    });
  } catch {
    return res.status(500).json({
      status: "error",
      message: "Failed to fetch workflow",
    });
  }
}