import { ActionType, Prisma } from "@prisma/client";
import { sendEmailAction } from "./actions/send-email.action";
import { logMessageAction } from "./actions/log-message.action";
import { delayAction } from "./actions/delay.action";

function getConfigObject(config: Prisma.JsonValue): Record<string, unknown> {
  if (!config || typeof config !== "object" || Array.isArray(config)) {
    throw new Error("Action config must be an object");
  }

  return config as Record<string, unknown>;
}

export async function runAction(
  actionType: ActionType,
  config: Prisma.JsonValue
) {
  const configObject = getConfigObject(config);

  switch (actionType) {
    case ActionType.SEND_EMAIL:
      return sendEmailAction(configObject);

    case ActionType.LOG_MESSAGE:
      return logMessageAction(configObject);

    case ActionType.DELAY:
      return delayAction(configObject);

    default:
      throw new Error(`Unsupported action type: ${actionType}`);
  }
}