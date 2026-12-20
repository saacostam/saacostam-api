import { vi } from "vitest";
import type { FootballClient } from "@/apps/football-agent/shared/clients/domain";

export function mockFootballClient() {
	return {
		getCountries: vi.fn(),
		getLeagues: vi.fn(),
		getTeams: vi.fn(),
		getRecentTeamFixtures: vi.fn(),
		getUpcomingTeamFixtures: vi.fn(),
	} satisfies FootballClient;
}
