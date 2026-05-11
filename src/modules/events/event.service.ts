import { prisma } from "../../config/prisma";
import { executeWorkflow } from "../../engine/workflow-engine";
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

  const results = [];

  for (const workflow of workflows) {
    const result = await executeWorkflow(workflow, input.payload);
    results.push(result);
  }

  return {
    eventType: input.type,
    matchedWorkflows: workflows.length,
    results,
  };
}