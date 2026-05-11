import { prisma } from "../../config/prisma";

export async function getExecutions() {
  return prisma.workflowExecution.findMany({
    orderBy: {
      createdAt: "desc",
    },
    include: {
      workflow: {
        select: {
          id: true,
          name: true,
          triggerType: true,
        },
      },
      actions: {
        orderBy: {
          createdAt: "asc",
        },
        include: {
          workflowAction: {
            select: {
              id: true,
              order: true,
              type: true,
              config: true,
            },
          },
        },
      },
    },
  });
}

export async function getExecutionById(id: string) {
  return prisma.workflowExecution.findUnique({
    where: {
      id,
    },
    include: {
      workflow: {
        select: {
          id: true,
          name: true,
          triggerType: true,
        },
      },
      actions: {
        orderBy: {
          createdAt: "asc",
        },
        include: {
          workflowAction: {
            select: {
              id: true,
              order: true,
              type: true,
              config: true,
            },
          },
        },
      },
    },
  });
}

export async function getExecutionsByWorkflowId(workflowId: string) {
  return prisma.workflowExecution.findMany({
    where: {
      workflowId,
    },
    orderBy: {
      createdAt: "desc",
    },
    include: {
      actions: {
        orderBy: {
          createdAt: "asc",
        },
        include: {
          workflowAction: {
            select: {
              id: true,
              order: true,
              type: true,
              config: true,
            },
          },
        },
      },
    },
  });
}