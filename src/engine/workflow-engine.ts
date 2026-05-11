import {
  ActionType,
  ExecutionStatus,
  Prisma,
  Workflow,
  WorkflowAction,
} from "@prisma/client";
import { prisma } from "../config/prisma";
import { runAction } from "./action-runner";
import {
  enqueueWorkflowResume,
  WorkflowJobData,
} from "../queue/workflow.queue";

type WorkflowWithActions = Workflow & {
  actions: WorkflowAction[];
};

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Unknown error";
}

function getConfigObject(config: Prisma.JsonValue): Record<string, unknown> {
  if (!config || typeof config !== "object" || Array.isArray(config)) {
    throw new Error("Action config must be an object");
  }

  return config as Record<string, unknown>;
}

function getDelayDurationMs(config: Prisma.JsonValue) {
  const configObject = getConfigObject(config);

  if (typeof configObject.durationMs !== "number") {
    throw new Error("delay action requires config.durationMs");
  }

  if (configObject.durationMs < 0) {
    throw new Error("delay durationMs cannot be negative");
  }

  return configObject.durationMs;
}

async function getWorkflowWithActions(workflowId: string) {
  return prisma.workflow.findUnique({
    where: {
      id: workflowId,
    },
    include: {
      actions: {
        orderBy: {
          order: "asc",
        },
      },
    },
  });
}

async function markWorkflowSuccess(workflowExecutionId: string) {
  await prisma.workflowExecution.update({
    where: {
      id: workflowExecutionId,
    },
    data: {
      status: ExecutionStatus.SUCCESS,
      completedAt: new Date(),
    },
  });
}

async function markWorkflowFailed(
  workflowExecutionId: string,
  errorMessage: string
) {
  await prisma.workflowExecution.update({
    where: {
      id: workflowExecutionId,
    },
    data: {
      status: ExecutionStatus.FAILED,
      error: errorMessage,
      completedAt: new Date(),
    },
  });
}

async function createWorkflowExecution(
  workflow: WorkflowWithActions,
  payload?: Prisma.InputJsonObject
) {
  return prisma.workflowExecution.create({
    data: {
      workflowId: workflow.id,
      triggerType: workflow.triggerType,
      payload: payload ?? {},
      status: ExecutionStatus.RUNNING,
      startedAt: new Date(),
    },
  });
}

async function markRemainingActionsAsSkipped(params: {
  workflowExecutionId: string;
  remainingActions: WorkflowAction[];
}) {
  const { workflowExecutionId, remainingActions } = params;

  if (remainingActions.length === 0) {
    return;
  }

  await prisma.actionExecution.createMany({
    data: remainingActions.map((remainingAction) => ({
      workflowExecutionId,
      workflowActionId: remainingAction.id,
      actionType: remainingAction.type,
      status: ExecutionStatus.SKIPPED,
      error: "Skipped because a previous action failed",
      startedAt: null,
      completedAt: new Date(),
    })),
  });
}

export async function executeWorkflowJob(jobData: WorkflowJobData) {
  const workflow = await getWorkflowWithActions(jobData.workflowId);

  if (!workflow) {
    throw new Error(`Workflow not found: ${jobData.workflowId}`);
  }

  const workflowExecutionId =
    jobData.workflowExecutionId ??
    (
      await createWorkflowExecution(workflow, jobData.payload)
    ).id;

  const startIndex = jobData.startIndex ?? 0;
  const sortedActions = workflow.actions;

  if (startIndex >= sortedActions.length) {
    await markWorkflowSuccess(workflowExecutionId);

    return {
      workflowExecutionId,
      workflowId: workflow.id,
      status: ExecutionStatus.SUCCESS,
    };
  }

  for (let index = startIndex; index < sortedActions.length; index++) {
    const action = sortedActions[index];

    const actionExecution = await prisma.actionExecution.create({
      data: {
        workflowExecutionId,
        workflowActionId: action.id,
        actionType: action.type,
        status: ExecutionStatus.RUNNING,
        startedAt: new Date(),
      },
    });

    try {
      if (action.type === ActionType.DELAY) {
        const delayMs = getDelayDurationMs(action.config);

        await enqueueWorkflowResume(
          {
            workflowId: workflow.id,
            workflowExecutionId,
            payload: jobData.payload,
            startIndex: index + 1,
          },
          delayMs
        );

        await prisma.actionExecution.update({
          where: {
            id: actionExecution.id,
          },
          data: {
            status: ExecutionStatus.SUCCESS,
            completedAt: new Date(),
          },
        });

        return {
          workflowExecutionId,
          workflowId: workflow.id,
          status: "DELAYED",
          resumeInMs: delayMs,
        };
      }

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

      const remainingActions = sortedActions.slice(index + 1);

      await markRemainingActionsAsSkipped({
        workflowExecutionId,
        remainingActions,
      });

      await markWorkflowFailed(workflowExecutionId, errorMessage);

      return {
        workflowExecutionId,
        workflowId: workflow.id,
        status: ExecutionStatus.FAILED,
        error: errorMessage,
      };
    }
  }

  await markWorkflowSuccess(workflowExecutionId);

  return {
    workflowExecutionId,
    workflowId: workflow.id,
    status: ExecutionStatus.SUCCESS,
  };
}