type LogMessageConfig = {
  message?: unknown;
};

export async function logMessageAction(config: LogMessageConfig) {
  if (typeof config.message !== "string") {
    throw new Error("log_message action requires config.message");
  }

  console.log("[WORKFLOW LOG]", config.message);

  return {
    logged: true,
  };
}