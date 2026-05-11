# Project Context

## Project Name

Workflow Automation Engine / Mini Zapier

## Objective

Build a backend system that allows users to create automated workflows triggered by events.

A workflow consists of:

- one trigger
- an ordered list of actions

When a trigger occurs, the system finds matching workflows and executes their actions in order.

## Example Workflow

When a new user is created:

1. send a welcome email
2. log the event

## Core Requirements

- Create workflows
- Store workflows in PostgreSQL
- Support triggers:
  - user.created
  - user.deleted
  - manual.trigger
- Support actions:
  - send_email
  - log_message
  - delay
- Execute workflow actions in order
- Track execution history
- Handle failures gracefully
- Provide API documentation and clear explanations

## Required API Endpoints

- Create workflow
- Get workflows
- Trigger event manually
- View execution history

## Tech Stack

- Node.js
- Express
- TypeScript
- Prisma
- PostgreSQL
- BullMQ
- Redis

## Development Approach

The project will be built in phases:

1. Foundation
2. Database Models
3. Workflow CRUD
4. Execution Engine
5. Delay and Async Queue
6. Failure Handling
7. README and Evaluation Preparation

Each phase must be completed, tested, documented, and committed before moving to the next phase.

## Assessment Focus

This project evaluates:

- backend system design
- database modeling
- workflow execution
- asynchronous processing
- failure handling
- ability to explain engineering decisions
