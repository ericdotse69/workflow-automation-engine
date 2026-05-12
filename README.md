# Workflow Automation Engine / Mini Zapier

A backend engineering assessment project that implements a workflow automation engine similar to a small version of Zapier.

The system allows users to create workflows that are triggered by events. Each workflow has one trigger and an ordered list of actions. When an event is fired, the system finds matching workflows and executes their actions in order.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [System Architecture](#system-architecture)
- [Folder Structure](#folder-structure)
- [Database Design](#database-design)
- [Core Concepts](#core-concepts)
- [Workflow Data Flow](#workflow-data-flow)
- [Async Processing and Queue Design](#async-processing-and-queue-design)
- [Delay Action Design](#delay-action-design)
- [Failure Handling Strategy](#failure-handling-strategy)
- [API Documentation](#api-documentation)
- [Setup Instructions](#setup-instructions)
- [Testing the System](#testing-the-system)
- [Edge Cases Considered](#edge-cases-considered)
- [Future Improvements](#future-improvements)

---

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