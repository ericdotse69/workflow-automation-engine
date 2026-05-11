type SendEmailConfig = {
  to?: unknown;
  subject?: unknown;
  body?: unknown;
};

export async function sendEmailAction(config: SendEmailConfig) {
  if (typeof config.to !== "string") {
    throw new Error("send_email action requires config.to");
  }

  if (typeof config.subject !== "string") {
    throw new Error("send_email action requires config.subject");
  }

  if (typeof config.body !== "string") {
    throw new Error("send_email action requires config.body");
  }

  console.log("[MOCK EMAIL SENT]", {
    to: config.to,
    subject: config.subject,
    body: config.body,
  });

  return {
    sent: true,
    provider: "mock",
  };
}