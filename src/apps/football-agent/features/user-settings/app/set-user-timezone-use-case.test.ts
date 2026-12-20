import { describe, expect, it } from "vitest";
import { mockUserSettingsRepository } from "@/apps/football-agent/features/user-settings/test";
import { mockDateAdapter } from "@/apps/football-agent/shared/adapters/test";
import { BaseDomainError, DomainErrorType } from "@/shared/errors/domain";
import { SetUserTimezoneUseCase } from "./set-user-timezone-use-case";

function getUseCase() {
	const dateAdapter = mockDateAdapter();
	const userSettingsRepository = mockUserSettingsRepository();
	const useCase = new SetUserTimezoneUseCase(
		userSettingsRepository,
		dateAdapter,
	);

	return {
		dateAdapter,
		useCase,
		userSettingsRepository,
	};
}

describe("SetUserTimezoneUseCase", () => {
	it("validates and upserts the timezone", async () => {
		const { dateAdapter, useCase, userSettingsRepository } = getUseCase();
		dateAdapter.isValidTimezone.mockReturnValue(true);
		userSettingsRepository.upsert.mockResolvedValue({
			userId: "user-id",
			timezone: "America/Bogota",
		});

		const result = await useCase.run({
			userId: "user-id",
			timezone: "America/Bogota",
		});

		expect(dateAdapter.isValidTimezone).toHaveBeenCalledExactlyOnceWith(
			"America/Bogota",
		);
		expect(userSettingsRepository.upsert).toHaveBeenCalledExactlyOnceWith(
			"user-id",
			"America/Bogota",
		);
		expect(result).toEqual({ timezone: "America/Bogota" });
	});

	it("rejects an invalid timezone without persisting it", async () => {
		const { dateAdapter, useCase, userSettingsRepository } = getUseCase();
		dateAdapter.isValidTimezone.mockReturnValue(false);

		let error: unknown;

		try {
			await useCase.run({
				userId: "user-id",
				timezone: "Invalid/Timezone",
			});
		} catch (caughtError) {
			error = caughtError;
		}

		expect(error).toBeInstanceOf(BaseDomainError);
		expect(error).toMatchObject({
			type: DomainErrorType.BAD_REQUEST,
			userMessage:
				"Invalid timezone. Use a valid IANA timezone name such as America/Bogota.",
			errors: [
				{
					field: "timezone",
					message: "Must be a valid IANA timezone name",
				},
			],
		});
		expect(userSettingsRepository.upsert).not.toHaveBeenCalled();
	});
});
