import { prisma } from "../../config/prisma";
import { mapActionType, mapTriggerType } from "../../utils/enum-mappers";
import { CreateWorkflowInput } from "./workflow.validation";

export async function createWorkflow(input: CreateWorkflowInput) {
  const triggerType = mapTriggerType(input.triggerType);

  const sortedActions = [...input.actions].sort((a, b) => a.order - b.order);

  const workflow = await prisma.$transaction(async (tx) => {
    const createdWorkflow = await tx.workflow.create({
      data: {
        name: input.name,
        triggerType,
      },
    });

    await tx.workflowAction.createMany({
      data: sortedActions.map((action) => ({
        workflowId: createdWorkflow.id,
        type: mapActionType(action.type),
        order: action.order,
        config: action.config,
      })),
    });

    return tx.workflow.findUnique({
      where: {
        id: createdWorkflow.id,
      },
      include: {
        actions: {
          orderBy: {
            order: "asc",
          },
        },
      },
    });
  });

  return workflow;
}

export async function getWorkflows() {
  return prisma.workflow.findMany({
    orderBy: {
      createdAt: "desc",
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

export async function getWorkflowById(id: string) {
  return prisma.workflow.findUnique({
    where: {
      id,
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