import type { NextFunction, Request, Response } from "express";
import { HumanMessage, type ReactAgent } from "langchain";
import { describe, expect, it, vi } from "vitest";
import { ZodError } from "zod";
import { DomainErrorType } from "@/shared/errors/domain";
import { agentRouter, handleAgentMessage } from "./router";

function getAgent() {
	const response = { messages: [] };
	const invoke = vi.fn(
		async (_input: { messages: HumanMessage[] }) => response,
	);
	const agent = { invoke } as unknown as ReactAgent;

	return {
		agent,
		invoke,
		response,
	};
}

describe("handleAgentMessage", () => {
	it("should invoke the agent with a human message", async () => {
		const { agent, invoke, response } = getAgent();

		const result = await handleAgentMessage(
			{ body: { message: "List all countries" } } as Request,
			agent,
			true,
		);

		expect(invoke).toHaveBeenCalledOnce();
		expect(invoke.mock.calls[0]?.[0].messages).toEqual([
			expect.any(HumanMessage),
		]);
		expect(invoke.mock.calls[0]?.[0].messages[0]?.content).toBe(
			"List all countries",
		);
		expect(result).toBe(response);
	});

	it("should reject an empty message", async () => {
		const { agent, invoke } = getAgent();

		await expect(
			handleAgentMessage({ body: { message: "   " } } as Request, agent, true),
		).rejects.toBeInstanceOf(ZodError);
		expect(invoke).not.toHaveBeenCalled();
	});

	it("should block requests when the endpoint is disabled", async () => {
		const { agent, invoke } = getAgent();

		await expect(
			handleAgentMessage(
				{ body: { message: "List all countries" } } as Request,
				agent,
				false,
			),
		).rejects.toMatchObject({
			name: "Domain Error",
			type: DomainErrorType.NOT_FOUND,
		});
		expect(invoke).not.toHaveBeenCalled();
	});
});

describe("agent route authentication", () => {
	it("rejects requests without a bearer token", () => {
		const route = agentRouter.stack.find(
			(layer) => layer.route?.path === "/",
		)?.route;
		const handler = route?.stack[0]?.handle;

		if (typeof handler !== "function") {
			throw new Error("Agent route handler not found");
		}

		const next = vi.fn() as NextFunction;
		const response = { json: vi.fn(), status: vi.fn() } as unknown as Response;

		handler({ headers: {} } as Request, response, next);

		expect(next).toHaveBeenCalledWith(
			expect.objectContaining({ type: DomainErrorType.UNAUTHORIZED }),
		);
	});
});
