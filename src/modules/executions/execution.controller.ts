import { Request, Response } from "express";
import {
  getExecutionById,
  getExecutions,
  getExecutionsByWorkflowId,
} from "./execution.service";

function getParamAsString(value: string | string[] | undefined) {
  if (!value || Array.isArray(value)) {
    return null;
  }

  return value;
}

export async function getExecutionsController(_req: Request, res: Response) {
  try {
    const executions = await getExecutions();

    return res.status(200).json({
      status: "success",
      data: executions,
    });
  } catch {
    return res.status(500).json({
      status: "error",
      message: "Failed to fetch executions",
    });
  }
}

export async function getExecutionByIdController(req: Request, res: Response) {
  try {
    const id = getParamAsString(req.params.id);

    if (!id) {
      return res.status(400).json({
        status: "error",
        message: "Invalid execution ID",
      });
    }

    const execution = await getExecutionById(id);

    if (!execution) {
      return res.status(404).json({
        status: "error",
        message: "Execution not found",
      });
    }

    return res.status(200).json({
      status: "success",
      data: execution,
    });
  } catch {
    return res.status(500).json({
      status: "error",
      message: "Failed to fetch execution",
    });
  }
}

export async function getWorkflowExecutionsController(
  req: Request,
  res: Response
) {
  try {
    const workflowId = getParamAsString(req.params.id);

    if (!workflowId) {
      return res.status(400).json({
        status: "error",
        message: "Invalid workflow ID",
      });
    }

    const executions = await getExecutionsByWorkflowId(workflowId);

    return res.status(200).json({
      status: "success",
      data: executions,
    });
  } catch {
    return res.status(500).json({
      status: "error",
      message: "Failed to fetch workflow executions",
    });
  }
}