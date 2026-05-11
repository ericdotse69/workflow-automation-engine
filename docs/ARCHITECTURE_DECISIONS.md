## Decision 11 — Use PostgreSQL Unix Socket in WSL

During local development in WSL, Prisma connects to PostgreSQL through the Unix socket instead of TCP.

Reason:

PostgreSQL was reachable through psql, but Prisma had trouble connecting through 127.0.0.1. Using the Unix socket keeps the database connection local to the WSL environment and avoids TCP connection issues.