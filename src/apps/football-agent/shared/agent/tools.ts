import { tool } from "langchain";
import { z } from "zod";
import {
	getAllCountriesUseCase,
	getAllLeaguesUseCase,
	getTeamFixturesUseCase,
	searchTeamsUseCase,
} from "@/apps/football-agent/shared/di";

export function createFootballTools(_userId: string) {
	const getAllCountriesTool = tool(async () => getAllCountriesUseCase.run(), {
		name: "get_all_countries",
		description:
			"Get all available countries, including their names, codes, and flag URLs.",
		schema: z.object({}),
	});

	const getAllLeaguesTool = tool(async () => getAllLeaguesUseCase.run(), {
		name: "get_all_leagues",
		description:
			"Get all available football leagues, including their IDs, names, and countries.",
		schema: z.object({}),
	});

	const searchTeamsTool = tool(
		async ({ search }) => searchTeamsUseCase.run({ search }),
		{
			name: "search_teams",
			description:
				"Search football teams by name or code. The search must contain at least three characters.",
			schema: z.object({
				search: z.string().trim().min(3),
			}),
		},
	);

	const getTeamFixturesTool = tool(
		async ({ teamId, limit }) => getTeamFixturesUseCase.run({ teamId, limit }),
		{
			name: "get_team_fixtures",
			description:
				"Get recent results and upcoming fixtures for a football team by team ID. Resolve the team name with search_teams first. Returns up to five recent and five upcoming fixtures by default.",
			schema: z.object({
				teamId: z.string().trim().min(1),
				limit: z.number().int().positive().optional(),
			}),
		},
	);

	return [
		getAllCountriesTool,
		getAllLeaguesTool,
		searchTeamsTool,
		getTeamFixturesTool,
	];
}
