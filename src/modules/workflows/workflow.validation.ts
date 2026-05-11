import { Prisma } from "@prisma/client";
const allowedTriggers = ["user.created", "user.deleted", "manual.trigger"];
const allowedActions = ["send_email", "log_message", "delay"];

export type CreateWorkflowInput = {
  name: string;
  triggerType: string;
  actions: {
    type: string;
    order: number;
    config: Prisma.InputJsonObject;
  }[];
};

export function validateCreateWorkflowInput(body: unknown): CreateWorkflowInput {
  if (!body || typeof body !== "object") {
    throw new Error("Request body is required");
  }

  const input = body as Partial<CreateWorkflowInput>;

  if (!input.name || typeof input.name !== "string") {
    throw new Error("Workflow name is required and must be a string");
  }

  if (!input.triggerType || typeof input.triggerType !== "string") {
    throw new Error("triggerType is required and must be a string");
  }

  if (!allowedTriggers.includes(input.triggerType)) {
    throw new Error(`Unsupported triggerType: ${input.triggerType}`);
  }

  if (!Array.isArray(input.actions) || input.actions.length === 0) {
    throw new Error("actions must be a non-empty array");
  }

  const seenOrders = new Set<number>();

  for (const action of input.actions) {
    if (!action.type || typeof action.type !== "string") {
      throw new Error("Each action must have a valid type");
    }

    if (!allowedActions.includes(action.type)) {
      throw new Error(`Unsupported action type: ${action.type}`);
    }

    if (typeof action.order !== "number") {
      throw new Error("Each action must have a numeric order");
    }

    if (seenOrders.has(action.order)) {
      throw new Error(`Duplicate action order found: ${action.order}`);
    }

    seenOrders.add(action.order);

    if (!action.config || typeof action.config !== "object" || Array.isArray(action.config)) {
      throw new Error("Each action must have a config object");
    }
  }

  return {
    name: input.name,
    triggerType: input.triggerType,
    actions: input.actions.map((action) => ({
      type: action.type,
      order: action.order,
      config: action.config as Prisma.InputJsonObject,
    })),
  };
}