import { Router } from "express";
import { authRouter } from "@/apps/football-agent/features/auth/presentation";
import { agentRouter } from "@/apps/football-agent/shared/agent";
import { errorHandlerMiddleware } from "@/shared/errors/presentation";

export const footballAgentRouter = Router();

footballAgentRouter.use("/auth", authRouter);
footballAgentRouter.use("/agent", agentRouter);

footballAgentRouter.use(errorHandlerMiddleware);
