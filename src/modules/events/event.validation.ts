import { Prisma } from "@prisma/client";

const allowedTriggers = ["user.created", "user.deleted", "manual.trigger"];

export type TriggerEventInput = {
  type: string;
  payload?: Prisma.InputJsonObject;
};

export function validateTriggerEventInput(body: unknown): TriggerEventInput {
  if (!body || typeof body !== "object") {
    throw new Error("Request body is required");
  }

  const input = body as {
    type?: unknown;
    payload?: unknown;
  };

  if (!input.type || typeof input.type !== "string") {
    throw new Error("Event type is required and must be a string");
  }

  if (!allowedTriggers.includes(input.type)) {
    throw new Error(`Unsupported event type: ${input.type}`);
  }

  if (
    input.payload !== undefined &&
    (input.payload === null ||
      typeof input.payload !== "object" ||
      Array.isArray(input.payload))
  ) {
    throw new Error("payload must be an object when provided");
  }

  return {
    type: input.type,
    payload: input.payload as Prisma.InputJsonObject | undefined,
  };
}