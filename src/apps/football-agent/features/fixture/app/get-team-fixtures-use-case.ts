import type { Fixture } from "@/apps/football-agent/features/fixture/domain";
import type { DateAdapter } from "@/apps/football-agent/shared/adapters/domain";
import type { FootballClient } from "@/apps/football-agent/shared/clients/domain";

const DEFAULT_FIXTURE_LIMIT = 5;

export interface GetTeamFixturesUseCaseInput {
	teamId: string;
	limit?: number;
}

export type FixtureSummary = Omit<Fixture, "kickoffAt"> & {
	kickoffAt: string;
};

export interface GetTeamFixturesUseCaseOutput {
	recent: FixtureSummary[];
	upcoming: FixtureSummary[];
}

export class GetTeamFixturesUseCase {
	constructor(
		private fbClient: FootballClient,
		private dateAdapter: DateAdapter,
	) {}

	async run({
		teamId,
		limit = DEFAULT_FIXTURE_LIMIT,
	}: GetTeamFixturesUseCaseInput): Promise<GetTeamFixturesUseCaseOutput> {
		const [recentFixtures, upcomingFixtures] = await Promise.all([
			this.fbClient.getRecentTeamFixtures({ teamId, limit }),
			this.fbClient.getUpcomingTeamFixtures({ teamId, limit }),
		]);

		return {
			recent: recentFixtures.response.map((fixture) =>
				this.toFixtureSummary(fixture),
			),
			upcoming: upcomingFixtures.response.map((fixture) =>
				this.toFixtureSummary(fixture),
			),
		};
	}

	private toFixtureSummary(fixture: Fixture): FixtureSummary {
		return {
			...fixture,
			kickoffAt: this.dateAdapter.toISOString(fixture.kickoffAt),
		};
	}
}
