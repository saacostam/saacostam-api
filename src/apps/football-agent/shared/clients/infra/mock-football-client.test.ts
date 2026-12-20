import { describe, expect, it } from "vitest";
import { MockFootballClient } from "./mock-football-client";

describe("MockFootballClient team fixtures", () => {
	it("returns limited recent and upcoming fixtures", async () => {
		const client = new MockFootballClient();
		const now = Date.now();

		const [recentFixtures, upcomingFixtures] = await Promise.all([
			client.getRecentTeamFixtures({
				teamId: "451",
				limit: 3,
			}),
			client.getUpcomingTeamFixtures({
				teamId: "451",
				limit: 3,
			}),
		]);
		const recent = recentFixtures.response;
		const upcoming = upcomingFixtures.response;

		expect(recent).toHaveLength(3);
		expect(upcoming).toHaveLength(3);
		expect(recent.every(({ status }) => status === "finished")).toBe(true);
		expect(recent.every(({ score }) => score !== null)).toBe(true);
		expect(upcoming.every(({ status }) => status === "scheduled")).toBe(true);
		expect(upcoming.every(({ score }) => score === null)).toBe(true);
		expect(recent.every(({ kickoffAt }) => kickoffAt < now)).toBe(true);
		expect(upcoming.every(({ kickoffAt }) => kickoffAt > now)).toBe(true);
	});
});
