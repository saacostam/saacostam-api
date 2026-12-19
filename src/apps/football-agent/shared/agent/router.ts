import { type Request, Router } from "express";
import { HumanMessage, type ReactAgent } from "langchain";
import { z } from "zod";
import { withAuth } from "@/apps/football-agent/shared/di";
import { CoreConfig } from "@/shared/config";
import { BaseDomainError, DomainErrorType } from "@/shared/errors/domain";
import { footballAgent } from "./agent";

const agentRequestSchema = z.object({
	message: z.string().trim().min(1),
});

export async function handleAgentMessage(
	request: Request,
	agent: ReactAgent,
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
			footballAgent,
			CoreConfig.ENABLE_FBA,
		);
		res.status(200).json(response);
	}),
);
