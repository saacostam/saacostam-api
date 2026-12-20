import { tool } from "langchain";
import { z } from "zod";
import {
	getAllCountriesUseCase,
	getAllLeaguesUseCase,
	searchTeamsUseCase,
} from "@/apps/football-agent/shared/di";

export const getAllCountriesTool = tool(
	async () => getAllCountriesUseCase.run(),
	{
		name: "get_all_countries",
		description:
			"Get all available countries, including their names, codes, and flag URLs.",
		schema: z.object({}),
	},
);

export const getAllLeaguesTool = tool(async () => getAllLeaguesUseCase.run(), {
	name: "get_all_leagues",
	description:
		"Get all available football leagues, including their IDs, names, and countries.",
	schema: z.object({}),
});

export const searchTeamsTool = tool(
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

export const footballTools = [
	getAllCountriesTool,
	getAllLeaguesTool,
	searchTeamsTool,
];
