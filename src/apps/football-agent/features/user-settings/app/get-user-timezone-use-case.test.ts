import { describe, expect, it } from "vitest";
import { mockUserSettingsRepository } from "@/apps/football-agent/features/user-settings/test";
import { GetUserTimezoneUseCase } from "./get-user-timezone-use-case";

function getUseCase() {
	const userSettingsRepository = mockUserSettingsRepository();
	const useCase = new GetUserTimezoneUseCase(userSettingsRepository);

	return {
		useCase,
		userSettingsRepository,
	};
}

describe("GetUserTimezoneUseCase", () => {
	it("returns the stored timezone", async () => {
		const { useCase, userSettingsRepository } = getUseCase();
		userSettingsRepository.findByUserId.mockResolvedValue({
			userId: "user-id",
			timezone: "America/Bogota",
		});

		const result = await useCase.run({ userId: "user-id" });

		expect(userSettingsRepository.findByUserId).toHaveBeenCalledExactlyOnceWith(
			"user-id",
		);
		expect(result).toEqual({ timezone: "America/Bogota" });
	});

	it("returns null when the user has no timezone", async () => {
		const { useCase, userSettingsRepository } = getUseCase();
		userSettingsRepository.findByUserId.mockResolvedValue(null);

		await expect(useCase.run({ userId: "user-id" })).resolves.toEqual({
			timezone: null,
		});
	});
});
