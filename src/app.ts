import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./docs/swagger";
import healthRoutes from "./routes/health.routes";
import workflowRoutes from "./modules/workflows/workflow.routes";
import eventRoutes from "./modules/events/event.routes";
import executionRoutes from "./modules/executions/execution.routes";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use(healthRoutes);
app.use(workflowRoutes);
app.use(eventRoutes);
app.use(executionRoutes);

app.use((_req, res) => {
  res.status(404).json({
    status: "error",
    message: "Route not found",
  });
});

export default app;