import { PrismaClient, ActionType, TriggerType } from "@prisma/client";

const prisma = new PrismaClient();

const demoWorkflowNames = [
  "Demo — Welcome User Workflow",
  "Demo — Manual Trigger Workflow",
  "Demo — Delay Workflow",
  "Demo — Failure Workflow",
];

async function main() {
  console.log("🌱 Starting database seed...");

  console.log("🧹 Removing existing demo workflows...");

  await prisma.workflow.deleteMany({
    where: {
      name: {
        in: demoWorkflowNames,
      },
    },
  });

  console.log("✅ Existing demo workflows removed.");

  console.log("➕ Creating welcome user workflow...");

  await prisma.workflow.create({
    data: {
      name: "Demo — Welcome User Workflow",
      triggerType: TriggerType.USER_CREATED,
      actions: {
        create: [
          {
            type: ActionType.SEND_EMAIL,
            order: 1,
            config: {
              to: "newuser@example.com",
              subject: "Welcome to the platform",
              body: "Thanks for signing up. We are excited to have you.",
            },
          },
          {
            type: ActionType.LOG_MESSAGE,
            order: 2,
            config: {
              message: "Welcome email workflow completed.",
            },
          },
        ],
      },
    },
  });

  console.log("➕ Creating manual trigger workflow...");

  await prisma.workflow.create({
    data: {
      name: "Demo — Manual Trigger Workflow",
      triggerType: TriggerType.MANUAL_TRIGGER,
      actions: {
        create: [
          {
            type: ActionType.LOG_MESSAGE,
            order: 1,
            config: {
              message: "Manual trigger workflow executed successfully.",
            },
          },
        ],
      },
    },
  });

  console.log("➕ Creating delay workflow...");

  await prisma.workflow.create({
    data: {
      name: "Demo — Delay Workflow",
      triggerType: TriggerType.MANUAL_TRIGGER,
      actions: {
        create: [
          {
            type: ActionType.LOG_MESSAGE,
            order: 1,
            config: {
              message: "Step 1 before delay.",
            },
          },
          {
            type: ActionType.DELAY,
            order: 2,
            config: {
              durationMs: 5000,
            },
          },
          {
            type: ActionType.LOG_MESSAGE,
            order: 3,
            config: {
              message: "Step 3 after delay.",
            },
          },
        ],
      },
    },
  });

  console.log("➕ Creating failure workflow...");

  await prisma.workflow.create({
    data: {
      name: "Demo — Failure Workflow",
      triggerType: TriggerType.USER_DELETED,
      actions: {
        create: [
          {
            type: ActionType.SEND_EMAIL,
            order: 1,
            config: {
              subject: "This email is missing a recipient",
              body: "This action should fail because config.to is missing.",
            },
          },
          {
            type: ActionType.LOG_MESSAGE,
            order: 2,
            config: {
              message: "This action should be skipped after failure.",
            },
          },
        ],
      },
    },
  });

  console.log("✅ Seed completed successfully.");
  console.log("");
  console.log("Created demo workflows:");
  console.log("- Demo — Welcome User Workflow");
  console.log("- Demo — Manual Trigger Workflow");
  console.log("- Demo — Delay Workflow");
  console.log("- Demo — Failure Workflow");
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });