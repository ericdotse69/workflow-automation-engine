import swaggerJsdoc from "swagger-jsdoc";

export const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Workflow Automation Engine API",
      version: "1.0.0",
      description:
        "API documentation for a backend workflow automation engine inspired by Zapier. It supports workflow creation, trigger-based execution, async queue processing, delay actions, failure handling, skipped actions, and execution history.",
    },
    servers: [
      {
        url: "http://127.0.0.1:3000",
        description: "Local development server",
      },
    ],
    tags: [
      {
        name: "Health",
        description: "Server health check",
      },
      {
        name: "Workflows",
        description: "Create and retrieve workflow definitions",
      },
      {
        name: "Events",
        description: "Trigger workflow execution",
      },
      {
        name: "Executions",
        description: "View workflow execution history",
      },
    ],
    paths: {
      "/health": {
        get: {
          tags: ["Health"],
          summary: "Health check",
          description: "Checks whether the API server is running.",
          responses: {
            "200": {
              description: "API server is running",
              content: {
                "application/json": {
                  example: {
                    status: "ok",
                    message: "Workflow engine API is running",
                  },
                },
              },
            },
          },
        },
      },

      "/workflows": {
        get: {
          tags: ["Workflows"],
          summary: "Get all workflows",
          description:
            "Returns all workflow definitions with their ordered actions.",
          responses: {
            "200": {
              description: "List of workflows",
              content: {
                "application/json": {
                  example: {
                    status: "success",
                    data: [
                      {
                        id: "workflow-id",
                        name: "Demo — Welcome User Workflow",
                        triggerType: "USER_CREATED",
                        isActive: true,
                        createdAt: "2026-05-14T13:24:46.447Z",
                        updatedAt: "2026-05-14T13:24:46.447Z",
                        actions: [
                          {
                            id: "action-id",
                            workflowId: "workflow-id",
                            type: "SEND_EMAIL",
                            order: 1,
                            config: {
                              to: "newuser@example.com",
                              subject: "Welcome to the platform",
                              body: "Thanks for signing up. We are excited to have you.",
                            },
                          },
                          {
                            id: "action-id",
                            workflowId: "workflow-id",
                            type: "LOG_MESSAGE",
                            order: 2,
                            config: {
                              message: "Welcome email workflow completed.",
                            },
                          },
                        ],
                      },
                    ],
                  },
                },
              },
            },
          },
        },

        post: {
          tags: ["Workflows"],
          summary: "Create a workflow",
          description:
            "Creates a workflow with a trigger and an ordered list of actions. The workflow and its actions are saved using a database transaction.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                example: {
                  name: "Welcome new user",
                  triggerType: "user.created",
                  actions: [
                    {
                      type: "send_email",
                      order: 1,
                      config: {
                        to: "user@example.com",
                        subject: "Welcome",
                        body: "Thanks for signing up",
                      },
                    },
                    {
                      type: "log_message",
                      order: 2,
                      config: {
                        message: "Welcome email sent",
                      },
                    },
                  ],
                },
              },
            },
          },
          responses: {
            "201": {
              description: "Workflow created successfully",
              content: {
                "application/json": {
                  example: {
                    status: "success",
                    message: "Workflow created successfully",
                    data: {
                      id: "workflow-id",
                      name: "Welcome new user",
                      triggerType: "USER_CREATED",
                      isActive: true,
                      actions: [
                        {
                          id: "action-id",
                          type: "SEND_EMAIL",
                          order: 1,
                          config: {
                            to: "user@example.com",
                            subject: "Welcome",
                            body: "Thanks for signing up",
                          },
                        },
                        {
                          id: "action-id",
                          type: "LOG_MESSAGE",
                          order: 2,
                          config: {
                            message: "Welcome email sent",
                          },
                        },
                      ],
                    },
                  },
                },
              },
            },
            "400": {
              description: "Validation error",
              content: {
                "application/json": {
                  example: {
                    status: "error",
                    message: "Unsupported triggerType: unknown.trigger",
                  },
                },
              },
            },
          },
        },
      },

      "/workflows/{id}": {
        get: {
          tags: ["Workflows"],
          summary: "Get one workflow by ID",
          description:
            "Returns one workflow definition and its ordered actions.",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "Workflow ID",
              schema: {
                type: "string",
              },
              example: "b3d08a14-739e-4ad8-ba16-08bc2c3bde7c",
            },
          ],
          responses: {
            "200": {
              description: "Workflow found",
              content: {
                "application/json": {
                  example: {
                    status: "success",
                    data: {
                      id: "b3d08a14-739e-4ad8-ba16-08bc2c3bde7c",
                      name: "Demo — Delay Workflow",
                      triggerType: "MANUAL_TRIGGER",
                      isActive: true,
                      actions: [
                        {
                          id: "action-id",
                          type: "LOG_MESSAGE",
                          order: 1,
                          config: {
                            message: "Step 1 before delay.",
                          },
                        },
                        {
                          id: "action-id",
                          type: "DELAY",
                          order: 2,
                          config: {
                            durationMs: 5000,
                          },
                        },
                        {
                          id: "action-id",
                          type: "LOG_MESSAGE",
                          order: 3,
                          config: {
                            message: "Step 3 after delay.",
                          },
                        },
                      ],
                    },
                  },
                },
              },
            },
            "404": {
              description: "Workflow not found",
              content: {
                "application/json": {
                  example: {
                    status: "error",
                    message: "Workflow not found",
                  },
                },
              },
            },
          },
        },
      },

      "/events": {
        post: {
          tags: ["Events"],
          summary: "Trigger an event",
          description:
            "Accepts an event, finds active workflows matching the event type, and queues them for asynchronous execution.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                examples: {
                  userCreated: {
                    summary: "Trigger user.created",
                    value: {
                      type: "user.created",
                      payload: {
                        userId: "123",
                        email: "user@example.com",
                      },
                    },
                  },
                  userDeleted: {
                    summary: "Trigger user.deleted",
                    value: {
                      type: "user.deleted",
                      payload: {
                        userId: "failure-demo",
                      },
                    },
                  },
                },
              },
            },
          },
          responses: {
            "200": {
              description: "Event accepted for async processing",
              content: {
                "application/json": {
                  example: {
                    status: "success",
                    message: "Event accepted for async processing",
                    data: {
                      eventType: "user.created",
                      matchedWorkflows: 1,
                      queuedJobs: [
                        {
                          jobId: "1",
                          workflowId: "workflow-id",
                        },
                      ],
                    },
                  },
                },
              },
            },
            "400": {
              description: "Invalid event input",
              content: {
                "application/json": {
                  example: {
                    status: "error",
                    message: "Unsupported event type: unknown.event",
                  },
                },
              },
            },
          },
        },
      },

      "/triggers/manual": {
        post: {
          tags: ["Events"],
          summary: "Trigger manual workflows",
          description:
            "Triggers workflows that listen for the manual.trigger event.",
          requestBody: {
            required: false,
            content: {
              "application/json": {
                example: {
                  source: "swagger_demo",
                },
              },
            },
          },
          responses: {
            "200": {
              description: "Manual trigger accepted for async processing",
              content: {
                "application/json": {
                  example: {
                    status: "success",
                    message: "Manual trigger accepted for async processing",
                    data: {
                      eventType: "manual.trigger",
                      matchedWorkflows: 1,
                      queuedJobs: [
                        {
                          jobId: "2",
                          workflowId: "workflow-id",
                        },
                      ],
                    },
                  },
                },
              },
            },
          },
        },
      },

      "/executions": {
        get: {
          tags: ["Executions"],
          summary: "Get all executions",
          description:
            "Returns workflow execution history, including workflow details and action execution details.",
          responses: {
            "200": {
              description: "List of workflow executions",
              content: {
                "application/json": {
                  example: {
                    status: "success",
                    data: [
                      {
                        id: "execution-id",
                        workflowId: "workflow-id",
                        triggerType: "USER_CREATED",
                        payload: {
                          userId: "123",
                          email: "user@example.com",
                        },
                        status: "SUCCESS",
                        startedAt: "2026-05-14T13:00:00.000Z",
                        completedAt: "2026-05-14T13:00:01.000Z",
                        error: null,
                        workflow: {
                          id: "workflow-id",
                          name: "Demo — Welcome User Workflow",
                          triggerType: "USER_CREATED",
                        },
                        actions: [
                          {
                            id: "action-execution-id",
                            workflowExecutionId: "execution-id",
                            workflowActionId: "workflow-action-id",
                            actionType: "SEND_EMAIL",
                            status: "SUCCESS",
                            startedAt: "2026-05-14T13:00:00.000Z",
                            completedAt: "2026-05-14T13:00:01.000Z",
                            error: null,
                          },
                        ],
                      },
                    ],
                  },
                },
              },
            },
          },
        },
      },

      "/executions/{id}": {
        get: {
          tags: ["Executions"],
          summary: "Get one execution by ID",
          description:
            "Returns one workflow execution with workflow details and action execution details.",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "Workflow execution ID",
              schema: {
                type: "string",
              },
              example: "18e8e9b8-ee5f-4a17-bf5f-4671a7c738db",
            },
          ],
          responses: {
            "200": {
              description: "Execution found",
              content: {
                "application/json": {
                  example: {
                    status: "success",
                    data: {
                      id: "18e8e9b8-ee5f-4a17-bf5f-4671a7c738db",
                      workflowId: "workflow-id",
                      triggerType: "USER_DELETED",
                      status: "FAILED",
                      error: "send_email action requires config.to",
                      actions: [
                        {
                          actionType: "SEND_EMAIL",
                          status: "FAILED",
                          error: "send_email action requires config.to",
                        },
                        {
                          actionType: "LOG_MESSAGE",
                          status: "SKIPPED",
                          error: "Skipped because a previous action failed",
                        },
                      ],
                    },
                  },
                },
              },
            },
            "404": {
              description: "Execution not found",
              content: {
                "application/json": {
                  example: {
                    status: "error",
                    message: "Execution not found",
                  },
                },
              },
            },
          },
        },
      },

      "/workflows/{id}/executions": {
        get: {
          tags: ["Executions"],
          summary: "Get executions for one workflow",
          description:
            "Returns all workflow executions for a specific workflow ID.",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "Workflow ID",
              schema: {
                type: "string",
              },
              example: "b3d08a14-739e-4ad8-ba16-08bc2c3bde7c",
            },
          ],
          responses: {
            "200": {
              description: "Workflow executions returned",
              content: {
                "application/json": {
                  example: {
                    status: "success",
                    data: [
                      {
                        id: "execution-id",
                        workflowId: "b3d08a14-739e-4ad8-ba16-08bc2c3bde7c",
                        triggerType: "MANUAL_TRIGGER",
                        status: "SUCCESS",
                        actions: [
                          {
                            actionType: "LOG_MESSAGE",
                            status: "SUCCESS",
                          },
                          {
                            actionType: "DELAY",
                            status: "SUCCESS",
                          },
                          {
                            actionType: "LOG_MESSAGE",
                            status: "SUCCESS",
                          },
                        ],
                      },
                    ],
                  },
                },
              },
            },
          },
        },
      },
    },
  },
  apis: [],
});