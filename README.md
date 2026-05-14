# Workflow Automation Engine / Mini Zapier

A backend engineering assessment project that implements a workflow automation engine similar to a small version of Zapier.

The system allows users to create workflows that are triggered by events. Each workflow has one trigger and an ordered list of actions. When an event is fired, the system finds matching workflows and executes their actions in order.

## Project Overview

This project allows users to define automated workflows.

A workflow contains:

1. a name
2. a trigger
3. an ordered list of actions

Example:

```txt
When a new user is created:
1. send a welcome email
2. log the event