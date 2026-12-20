import type { UserSettingsRepository } from "@/apps/football-agent/features/user-settings/domain";
import type { DateAdapter } from "@/apps/football-agent/shared/adapters/domain";
import { BaseDomainError, DomainErrorType } from "@/shared/errors/domain";

export interface SetUserTimezoneUseCaseInput {
	userId: string;
	timezone: string;
}

export interface SetUserTimezoneUseCaseOutput {
	timezone: string;
}

export class SetUserTimezoneUseCase {
	constructor(
		private readonly userSettingsRepository: UserSettingsRepository,
		private readonly dateAdapter: DateAdapter,
	) {}

	async run({
		userId,
		timezone,
	}: SetUserTimezoneUseCaseInput): Promise<SetUserTimezoneUseCaseOutput> {
		if (!this.dateAdapter.isValidTimezone(timezone)) {
			throw new BaseDomainError(
				{
					type: DomainErrorType.BAD_REQUEST,
					message:
						"[SetUserTimezoneUseCase.run] Invalid IANA timezone identifier",
					userMessage:
						"Invalid timezone. Use a valid IANA timezone name such as America/Bogota.",
				},
				[
					{
						field: "timezone",
						message: "Must be a valid IANA timezone name",
					},
				],
			);
		}

		const storedSettings = await this.userSettingsRepository.upsert(
			userId,
			timezone,
		);

		return {
			timezone: storedSettings.timezone,
		};
	}
}
