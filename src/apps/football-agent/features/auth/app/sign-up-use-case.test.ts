import { describe, expect, it } from "vitest";
import { UsernameAlreadyInUseError } from "@/apps/football-agent/features/user/domain";
import { mockUserRepository } from "@/apps/football-agent/features/user/test";
import {
	mockIdGenerator,
	mockPasswordHasher,
} from "@/apps/football-agent/shared/adapters/test";
import { SignUpUseCase } from "./sign-up-use-case";

function getUseCase() {
	const userRepository = mockUserRepository();
	const passwordHasher = mockPasswordHasher();
	const idGenerator = mockIdGenerator();
	const useCase = new SignUpUseCase(
		userRepository,
		passwordHasher,
		idGenerator,
	);

	return {
		idGenerator,
		passwordHasher,
		useCase,
		userRepository,
	};
}

describe("SignUpUseCase", () => {
	it("creates a user with a generated id and hashed password", async () => {
		const { idGenerator, passwordHasher, useCase, userRepository } =
			getUseCase();
		userRepository.findByUsername.mockResolvedValue(null);
		passwordHasher.hash.mockResolvedValue("hashed-password");
		idGenerator.gen.mockReturnValue("user-id");
		userRepository.create.mockResolvedValue({
			id: "user-id",
			username: "new-user",
		});

		await useCase.run({ username: "new-user", password: "password" });

		expect(passwordHasher.hash).toHaveBeenCalledExactlyOnceWith("password");
		expect(userRepository.create).toHaveBeenCalledExactlyOnceWith({
			id: "user-id",
			username: "new-user",
			passwordHash: "hashed-password",
		});
	});

	it("rejects a username that is already in use", async () => {
		const { idGenerator, passwordHasher, useCase, userRepository } =
			getUseCase();
		userRepository.findByUsername.mockResolvedValue({
			id: "existing-id",
			username: "taken",
		});

		await expect(
			useCase.run({ username: "taken", password: "password" }),
		).rejects.toBeInstanceOf(UsernameAlreadyInUseError);

		expect(passwordHasher.hash).not.toHaveBeenCalled();
		expect(idGenerator.gen).not.toHaveBeenCalled();
		expect(userRepository.create).not.toHaveBeenCalled();
	});
});
