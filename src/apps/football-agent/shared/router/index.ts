import { Router } from "express";
import { errorHandlerMiddleware } from "@/shared/errors/presentation";

export const footballAgentRouter = Router();

footballAgentRouter.use(errorHandlerMiddleware);
