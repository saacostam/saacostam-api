import type { NextFunction, Request, Response } from "express";
import { HumanMessage, type ReactAgent } from "langchain";
import { describe, expect, it, vi } from "vitest";
import { ZodError } from "zod";
import type { AuthenticatedRequest } from "@/apps/football-agent/features/auth/presentation";
import { DomainErrorType } from "@/shared/errors/domain";
import { agentRouter, handleAgentMessage } from "./router";

function getAgentFactory() {
	const response = { messages: [] };
	const invoke = vi.fn(
		async (_input: { messages: HumanMessage[] }) => response,
	);
	const agent = { invoke } as unknown as ReactAgent;
	const createAgent = vi.fn((_userId: string) => agent);

	return {
		agent,
		createAgent,
		invoke,
		response,
	};
}

function getRequest(message = "List all countries") {
	return {
		body: { message },
		user: { userId: "user-id" },
	} as AuthenticatedRequest;
}

describe("handleAgentMessage", () => {
	it("should create a user-scoped agent and invoke it with a human message", async () => {
		const { createAgent, invoke, response } = getAgentFactory();

		const result = await handleAgentMessage(getRequest(), createAgent, true);

		expect(createAgent).toHaveBeenCalledExactlyOnceWith("user-id");
		expect(invoke).toHaveBeenCalledOnce();
		expect(invoke.mock.calls[0]?.[0].messages).toEqual([
			expect.any(HumanMessage),
		]);
		expect(invoke.mock.calls[0]?.[0].messages[0]?.content).toBe(
			"List all countries",
		);
		expect(result).toBe(response);
	});

	it("should create a new agent for each request", async () => {
		const { createAgent } = getAgentFactory();

		await handleAgentMessage(getRequest(), createAgent, true);
		await handleAgentMessage(getRequest(), createAgent, true);

		expect(createAgent).toHaveBeenCalledTimes(2);
	});

	it("should reject an empty message", async () => {
		const { createAgent, invoke } = getAgentFactory();

		await expect(
			handleAgentMessage(getRequest("   "), createAgent, true),
		).rejects.toBeInstanceOf(ZodError);
		expect(createAgent).not.toHaveBeenCalled();
		expect(invoke).not.toHaveBeenCalled();
	});

	it("should block requests when the endpoint is disabled", async () => {
		const { createAgent, invoke } = getAgentFactory();

		await expect(
			handleAgentMessage(getRequest(), createAgent, false),
		).rejects.toMatchObject({
			name: "Domain Error",
			type: DomainErrorType.NOT_FOUND,
		});
		expect(createAgent).not.toHaveBeenCalled();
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
