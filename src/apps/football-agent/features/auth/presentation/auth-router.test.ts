import type { Request, Response } from "express";
import { describe, expect, it, vi } from "vitest";
import { handleLogin, handleSignUp } from "./auth-router";

function getResponse() {
	const response = {
		end: vi.fn(),
		json: vi.fn(),
		status: vi.fn(),
	};
	response.status.mockReturnValue(response);

	return response;
}

describe("auth router handlers", () => {
	it("signs up with validated credentials and returns 201", async () => {
		const signUpUseCase = { run: vi.fn().mockResolvedValue(undefined) };
		const response = getResponse();

		await handleSignUp(
			{
				body: { username: "new-user", password: "password" },
			} as Request,
			response as unknown as Response,
			signUpUseCase,
		);

		expect(signUpUseCase.run).toHaveBeenCalledExactlyOnceWith({
			username: "new-user",
			password: "password",
		});
		expect(response.status).toHaveBeenCalledExactlyOnceWith(201);
		expect(response.end).toHaveBeenCalledOnce();
	});

	it("logs in with validated credentials and returns the token", async () => {
		const loginUseCase = {
			run: vi.fn().mockResolvedValue({ token: "token" }),
		};
		const response = getResponse();

		await handleLogin(
			{
				body: { username: "username", password: "password" },
			} as Request,
			response as unknown as Response,
			loginUseCase,
		);

		expect(loginUseCase.run).toHaveBeenCalledExactlyOnceWith({
			username: "username",
			password: "password",
		});
		expect(response.status).toHaveBeenCalledExactlyOnceWith(200);
		expect(response.json).toHaveBeenCalledExactlyOnceWith({ token: "token" });
	});
});
