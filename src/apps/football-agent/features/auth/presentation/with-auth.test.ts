import type { NextFunction, Request, Response } from "express";
import { describe, expect, it, vi } from "vitest";
import { mockTokenAdapter } from "@/apps/football-agent/shared/adapters/test";
import { DomainErrorType } from "@/shared/errors/domain";
import { createWithAuth } from "./with-auth";

function getContext(authorization?: string) {
	const tokenAdapter = mockTokenAdapter();
	const handler = vi.fn();
	const next = vi.fn() as NextFunction;
	const request = {
		headers: authorization === undefined ? {} : { authorization },
	} as Request;
	const response = {} as Response;
	const wrapped = createWithAuth(tokenAdapter)(handler);

	return {
		handler,
		next,
		request,
		response,
		tokenAdapter,
		wrapped,
	};
}

describe("withAuth", () => {
	it("exposes the token payload to the wrapped handler", () => {
		const { handler, next, request, response, tokenAdapter, wrapped } =
			getContext("Bearer valid-token");
		tokenAdapter.validateToken.mockReturnValue({ userId: "user-id" });

		wrapped(request, response, next);

		expect(tokenAdapter.validateToken).toHaveBeenCalledExactlyOnceWith(
			"valid-token",
		);
		expect(handler).toHaveBeenCalledOnce();
		expect(handler.mock.calls[0]?.[0].user).toEqual({ userId: "user-id" });
		expect(next).not.toHaveBeenCalled();
	});

	it.each([
		undefined,
		"",
		"Basic credentials",
		"Bearer ",
		"Bearer token extra",
	])("rejects a malformed authorization header: %s", (authorization) => {
		const { handler, next, request, response, tokenAdapter, wrapped } =
			getContext(authorization);

		wrapped(request, response, next);

		expect(tokenAdapter.validateToken).not.toHaveBeenCalled();
		expect(handler).not.toHaveBeenCalled();
		expect(next).toHaveBeenCalledWith(
			expect.objectContaining({ type: DomainErrorType.UNAUTHORIZED }),
		);
	});

	it("rejects an invalid token", () => {
		const { handler, next, request, response, tokenAdapter, wrapped } =
			getContext("Bearer invalid-token");
		tokenAdapter.validateToken.mockReturnValue(undefined);

		wrapped(request, response, next);

		expect(handler).not.toHaveBeenCalled();
		expect(next).toHaveBeenCalledWith(
			expect.objectContaining({ type: DomainErrorType.UNAUTHORIZED }),
		);
	});
});
