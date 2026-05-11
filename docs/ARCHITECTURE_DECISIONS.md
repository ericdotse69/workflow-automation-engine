## Decision 11 — Use PostgreSQL Unix Socket in WSL

During local development in WSL, Prisma connects to PostgreSQL through the Unix socket instead of TCP.

Reason:

PostgreSQL was reachable through psql, but Prisma had trouble connecting through 127.0.0.1. Using the Unix socket keeps the database connection local to the WSL environment and avoids TCP connection issues.  ## Decision 12 — Stop Workflow on First Failed Action

The execution engine stops a workflow when an action fails.

Reason:

Workflow actions are ordered and later actions may depend on earlier actions. Continuing after a failed action could create misleading results. For example, if an email action fails, a later log action saying "email sent" would be incorrect.

This default behavior keeps execution predictable and makes failures easier to debug.