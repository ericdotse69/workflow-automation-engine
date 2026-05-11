import { Queue } from "bullmq";
import { Prisma } from "@prisma/client";
import { redisConnection } from "./redis";

export const WORKFLOW_QUEUE_NAME = "workflow-execution";

export type WorkflowJobData = {
  workflowId: string;
  payload?: Prisma.InputJsonObject;
  workflowExecutionId?: string;
  startIndex?: number;
};

export const workflowQueue = new Queue<WorkflowJobData>(WORKFLOW_QUEUE_NAME, {
  connection: redisConnection,
});

export async function enqueueWorkflowExecution(data: {
  workflowId: string;
  payload?: Prisma.InputJsonObject;
}) {
  return workflowQueue.add(
    "execute-workflow",
    {
      workflowId: data.workflowId,
      payload: data.payload,
      startIndex: 0,
    },
    {
      attempts: 1,
      removeOnComplete: 100,
      removeOnFail: false,
    }
  );
}

export async function enqueueWorkflowResume(
  data: WorkflowJobData,
  delayMs: number
) {
  return workflowQueue.add("resume-workflow", data, {
    delay: delayMs,
    attempts: 1,
    removeOnComplete: 100,
    removeOnFail: false,
  });
}