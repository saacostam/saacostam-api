import { Router } from "express";
import { HumanMessage, type ReactAgent } from "langchain";
import { z } from "zod";
import type { AuthenticatedRequest } from "@/apps/football-agent/features/auth/presentation";
import { withAuth } from "@/apps/football-agent/shared/di";
import { CoreConfig } from "@/shared/config";
import { BaseDomainError, DomainErrorType } from "@/shared/errors/domain";
import { createFootballAgent } from "./agent";

const agentRequestSchema = z.object({
	message: z.string().trim().min(1),
});

export async function handleAgentMessage(
	request: AuthenticatedRequest,
	createAgent: (userId: string) => ReactAgent,
	isEnabled: boolean,
) {
	if (!isEnabled) {
		throw new BaseDomainError({
			type: DomainErrorType.NOT_FOUND,
			message:
				"[agentRouter.post] The football agent endpoint requires ENABLE_FBA=true",
			userMessage: "Not found",
		});
	}

	const payload = agentRequestSchema.parse(request.body);
	const agent = createAgent(request.user.userId);

	return agent.invoke({
		messages: [new HumanMessage(payload.message)],
	});
}

export const agentRouter = Router();

agentRouter.post(
	"/",
	withAuth(async (req, res) => {
		const response = await handleAgentMessage(
			req,
			createFootballAgent,
			CoreConfig.ENABLE_FBA,
		);
		res.status(200).json(response);
	}),
);
