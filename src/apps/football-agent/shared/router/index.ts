import { Router } from "express";
import { agentRouter } from "@/apps/football-agent/shared/agent";
import { errorHandlerMiddleware } from "@/shared/errors/presentation";

export const footballAgentRouter = Router();

footballAgentRouter.use("/agent", agentRouter);

footballAgentRouter.use(errorHandlerMiddleware);
