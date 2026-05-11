type DelayConfig = {
  durationMs?: unknown;
};

export async function delayAction(config: DelayConfig) {
  if (typeof config.durationMs !== "number") {
    throw new Error("delay action requires config.durationMs");
  }

  if (config.durationMs < 0) {
    throw new Error("delay durationMs cannot be negative");
  }

  const maxDemoDelayMs = 10000;
  const durationMs = Math.min(config.durationMs, maxDemoDelayMs);

  console.log(`[DELAY ACTION] Waiting for ${durationMs}ms`);

  await new Promise((resolve) => setTimeout(resolve, durationMs));

  return {
    delayed: true,
    durationMs,
  };
}