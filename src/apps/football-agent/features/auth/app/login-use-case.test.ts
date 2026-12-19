import { describe, expect, it } from "vitest";
import { InvalidCredentialsError } from "@/apps/football-agent/features/auth/domain";
import { mockUserRepository } from "@/apps/football-agent/features/user/test";
import {
	mockPasswordHasher,
	mockTokenAdapter,
} from "@/apps/football-agent/shared/adapters/test";
import { LoginUseCase } from "./login-use-case";

function getUseCase() {
	const userRepository = mockUserRepository();
	const passwordHasher = mockPasswordHasher();
	const tokenAdapter = mockTokenAdapter();
	const useCase = new LoginUseCase(
		userRepository,
		passwordHasher,
		tokenAdapter,
	);

	return {
		passwordHasher,
		tokenAdapter,
		useCase,
		userRepository,
	};
}

describe("LoginUseCase", () => {
	it("rejects an unknown user without checking a password", async () => {
		const { passwordHasher, tokenAdapter, useCase, userRepository } =
			getUseCase();
		userRepository.findWithPasswordHashByUsername.mockResolvedValue(null);

		await expect(
			useCase.run({ username: "unknown", password: "password" }),
		).rejects.toBeInstanceOf(InvalidCredentialsError);

		expect(passwordHasher.compare).not.toHaveBeenCalled();
		expect(tokenAdapter.getToken).not.toHaveBeenCalled();
	});

	it("rejects an incorrect password without issuing a token", async () => {
		const { passwordHasher, tokenAdapter, useCase, userRepository } =
			getUseCase();
		userRepository.findWithPasswordHashByUsername.mockResolvedValue({
			id: "user-id",
			username: "username",
			passwordHash: "hashed-password",
		});
		passwordHasher.compare.mockResolvedValue(false);

		await expect(
			useCase.run({ username: "username", password: "wrong-password" }),
		).rejects.toBeInstanceOf(InvalidCredentialsError);

		expect(passwordHasher.compare).toHaveBeenCalledExactlyOnceWith(
			"wrong-password",
			"hashed-password",
		);
		expect(tokenAdapter.getToken).not.toHaveBeenCalled();
	});

	it("returns a token for valid credentials", async () => {
		const { passwordHasher, tokenAdapter, useCase, userRepository } =
			getUseCase();
		userRepository.findWithPasswordHashByUsername.mockResolvedValue({
			id: "user-id",
			username: "username",
			passwordHash: "hashed-password",
		});
		passwordHasher.compare.mockResolvedValue(true);
		tokenAdapter.getToken.mockReturnValue("token");

		const result = await useCase.run({
			username: "username",
			password: "password",
		});

		expect(result).toEqual({ token: "token" });
		expect(tokenAdapter.getToken).toHaveBeenCalledExactlyOnceWith({
			userId: "user-id",
		});
	});
});
