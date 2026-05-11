import { prisma } from "../../config/prisma";
import { enqueueWorkflowExecution } from "../../queue/workflow.queue";
import { mapTriggerType } from "../../utils/enum-mappers";
import { TriggerEventInput } from "./event.validation";

export async function triggerEvent(input: TriggerEventInput) {
  const triggerType = mapTriggerType(input.type);

  const workflows = await prisma.workflow.findMany({
    where: {
      triggerType,
      isActive: true,
    },
    include: {
      actions: {
        orderBy: {
          order: "asc",
        },
      },
    },
  });

  const jobs = [];

  for (const workflow of workflows) {
    const job = await enqueueWorkflowExecution({
      workflowId: workflow.id,
      payload: input.payload,
    });

    jobs.push({
      jobId: job.id,
      workflowId: workflow.id,
    });
  }

  return {
    eventType: input.type,
    matchedWorkflows: workflows.length,
    queuedJobs: jobs,
  };
}