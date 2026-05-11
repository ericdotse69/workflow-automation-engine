import { ActionType, TriggerType } from "@prisma/client";

export function mapTriggerType(triggerType: string): TriggerType {
  switch (triggerType) {
    case "user.created":
      return TriggerType.USER_CREATED;
    case "user.deleted":
      return TriggerType.USER_DELETED;
    case "manual.trigger":
      return TriggerType.MANUAL_TRIGGER;
    default:
      throw new Error(`Unsupported trigger type: ${triggerType}`);
  }
}

export function mapActionType(actionType: string): ActionType {
  switch (actionType) {
    case "send_email":
      return ActionType.SEND_EMAIL;
    case "log_message":
      return ActionType.LOG_MESSAGE;
    case "delay":
      return ActionType.DELAY;
    default:
      throw new Error(`Unsupported action type: ${actionType}`);
  }
}