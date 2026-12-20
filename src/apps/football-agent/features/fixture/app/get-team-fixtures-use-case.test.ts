import { describe, expect, it } from "vitest";
import { mockDateAdapter } from "@/apps/football-agent/shared/adapters/test";
import { mockFootballClient } from "@/apps/football-agent/shared/clients/test";
import { GetTeamFixturesUseCase } from "./get-team-fixtures-use-case";

function getUseCase() {
	const fbClient = mockFootballClient();
	const dateAdapter = mockDateAdapter();
	const uc = new GetTeamFixturesUseCase(fbClient, dateAdapter);

	return {
		dateAdapter,
		fbClient,
		uc,
	};
}

describe("GetTeamFixturesUseCase", () => {
	it("should retrieve five recent and five upcoming fixtures by default", async () => {
		const { dateAdapter, fbClient, uc } = getUseCase();
		const recent = [{ id: "recent-fixture", kickoffAt: 1000 }];
		const upcoming = [{ id: "upcoming-fixture", kickoffAt: 2000 }];
		dateAdapter.toISOString.mockImplementation(
			(timestamp: number) => `date-${timestamp}`,
		);
		fbClient.getRecentTeamFixtures.mockResolvedValue({
			paging: { current: 1, total: 1 },
			response: recent,
		});
		fbClient.getUpcomingTeamFixtures.mockResolvedValue({
			paging: { current: 1, total: 1 },
			response: upcoming,
		});

		const result = await uc.run({
			teamId: "451",
		});

		expect(fbClient.getRecentTeamFixtures).toHaveBeenCalledWith({
			teamId: "451",
			limit: 5,
		});
		expect(fbClient.getUpcomingTeamFixtures).toHaveBeenCalledWith({
			teamId: "451",
			limit: 5,
		});
		expect(dateAdapter.toISOString).toHaveBeenCalledWith(1000);
		expect(dateAdapter.toISOString).toHaveBeenCalledWith(2000);
		expect(result).toEqual({
			recent: [{ id: "recent-fixture", kickoffAt: "date-1000" }],
			upcoming: [{ id: "upcoming-fixture", kickoffAt: "date-2000" }],
		});
	});

	it("should forward a custom fixture limit", async () => {
		const { fbClient, uc } = getUseCase();
		fbClient.getRecentTeamFixtures.mockResolvedValue({
			paging: { current: 1, total: 1 },
			response: [],
		});
		fbClient.getUpcomingTeamFixtures.mockResolvedValue({
			paging: { current: 1, total: 1 },
			response: [],
		});

		await uc.run({ teamId: "451", limit: 10 });

		expect(fbClient.getRecentTeamFixtures).toHaveBeenCalledWith({
			teamId: "451",
			limit: 10,
		});
		expect(fbClient.getUpcomingTeamFixtures).toHaveBeenCalledWith({
			teamId: "451",
			limit: 10,
		});
	});
});
