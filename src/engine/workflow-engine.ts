import {
  ExecutionStatus,
  Prisma,
  Workflow,
  WorkflowAction,
} from "@prisma/client";
import { prisma } from "../config/prisma";
import { runAction } from "./action-runner";

type WorkflowWithActions = Workflow & {
  actions: WorkflowAction[];
};

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Unknown error";
}

export async function executeWorkflow(
  workflow: WorkflowWithActions,
  payload?: Prisma.InputJsonObject
) {
  const workflowExecution = await prisma.workflowExecution.create({
    data: {
      workflowId: workflow.id,
      triggerType: workflow.triggerType,
      payload: payload ?? {},
      status: ExecutionStatus.RUNNING,
      startedAt: new Date(),
    },
  });

  const sortedActions = [...workflow.actions].sort((a, b) => a.order - b.order);

  for (const action of sortedActions) {
    const actionExecution = await prisma.actionExecution.create({
      data: {
        workflowExecutionId: workflowExecution.id,
        workflowActionId: action.id,
        actionType: action.type,
        status: ExecutionStatus.RUNNING,
        startedAt: new Date(),
      },
    });

    try {
      await runAction(action.type, action.config);

      await prisma.actionExecution.update({
        where: {
          id: actionExecution.id,
        },
        data: {
          status: ExecutionStatus.SUCCESS,
          completedAt: new Date(),
        },
      });
    } catch (error) {
      const errorMessage = getErrorMessage(error);

      await prisma.actionExecution.update({
        where: {
          id: actionExecution.id,
        },
        data: {
          status: ExecutionStatus.FAILED,
          error: errorMessage,
          completedAt: new Date(),
        },
      });

      await prisma.workflowExecution.update({
        where: {
          id: workflowExecution.id,
        },
        data: {
          status: ExecutionStatus.FAILED,
          error: errorMessage,
          completedAt: new Date(),
        },
      });

      return {
        workflowExecutionId: workflowExecution.id,
        workflowId: workflow.id,
        status: ExecutionStatus.FAILED,
        error: errorMessage,
      };
    }
  }

  await prisma.workflowExecution.update({
    where: {
      id: workflowExecution.id,
    },
    data: {
      status: ExecutionStatus.SUCCESS,
      completedAt: new Date(),
    },
  });

  return {
    workflowExecutionId: workflowExecution.id,
    workflowId: workflow.id,
    status: ExecutionStatus.SUCCESS,
  };
}