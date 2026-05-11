import "dotenv/config";
import { Worker } from "bullmq";
import { prisma } from "../config/prisma";
import { executeWorkflowJob } from "../engine/workflow-engine";
import {
  WORKFLOW_QUEUE_NAME,
  WorkflowJobData,
  workflowQueue,
} from "./workflow.queue";
import { redisConnection } from "./redis";

const concurrency = Number(process.env.WORKER_CONCURRENCY || 5);

const worker = new Worker<WorkflowJobData>(
  WORKFLOW_QUEUE_NAME,
  async (job) => {
    console.log(`[WORKER] Processing job ${job.id} (${job.name})`);

    const result = await executeWorkflowJob(job.data);

    console.log(`[WORKER] Completed job ${job.id}`, result);

    return result;
  },
  {
    connection: redisConnection,
    concurrency,
  }
);

worker.on("failed", (job, error) => {
  console.error(`[WORKER] Job ${job?.id} failed`, error);
});

worker.on("ready", () => {
  console.log(`[WORKER] Listening on queue: ${WORKFLOW_QUEUE_NAME}`);
});

async function shutdown() {
  console.log("[WORKER] Shutting down...");

  await worker.close();
  await workflowQueue.close();
  await prisma.$disconnect();

  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);