import type { UserSettingsRepository } from "@/apps/football-agent/features/user-settings/domain";

export interface GetUserTimezoneUseCaseInput {
	userId: string;
}

export interface GetUserTimezoneUseCaseOutput {
	timezone: string | null;
}

export class GetUserTimezoneUseCase {
	constructor(
		private readonly userSettingsRepository: UserSettingsRepository,
	) {}

	async run({
		userId,
	}: GetUserTimezoneUseCaseInput): Promise<GetUserTimezoneUseCaseOutput> {
		const userSettings = await this.userSettingsRepository.findByUserId(userId);

		return {
			timezone: userSettings?.timezone ?? null,
		};
	}
}
