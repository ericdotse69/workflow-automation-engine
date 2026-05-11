## Decision 11 — Use PostgreSQL Unix Socket in WSL

During local development in WSL, Prisma connects to PostgreSQL through the Unix socket instead of TCP.

Reason:

PostgreSQL was reachable through psql, but Prisma had trouble connecting through 127.0.0.1. Using the Unix socket keeps the database connection local to the WSL environment and avoids TCP connection issues.  ## Decision 12 — Stop Workflow on First Failed Action

The execution engine stops a workflow when an action fails.

Reason:

Workflow actions are ordered and later actions may depend on earlier actions. Continuing after a failed action could create misleading results. For example, if an email action fails, a later log action saying "email sent" would be incorrect.

This default behavior keeps execution predictable and makes failures easier to debug.
## Decision 13 — Use BullMQ and Redis for Async Workflow Execution

The system uses BullMQ with Redis to process workflow executions in the background.

Reason:

Workflow execution may involve long-running actions such as delays. Running these actions directly inside the HTTP request would block the request and could cause timeouts.

By using a queue, the API can accept an event quickly and return a response while a worker processes the workflow asynchronously.

## Decision 14 — Resume Delayed Workflows with Queue Jobs
Delay actions schedule a new delayed queue job that resumes the workflow from the next action.

Reason:

This avoids blocking the worker with long in-memory timers and makes delayed execution more realistic. The workflow execution ID is preserved so the same execution history continues after the delay.

## Decision 15 — Record Skipped Actions After Failure

When an action fails, the workflow stops and remaining actions are recorded as skipped.

Reason:

This makes execution history clearer. Instead of simply missing later actions, the history explicitly shows that they were not run because an earlier action failed.

This supports the stop-on-failure strategy while improving debugging and auditability.