import { tool } from "langchain";
import { z } from "zod";
import {
	getAllCountriesUseCase,
	getAllLeaguesUseCase,
	getAllTeamsUseCase,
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

export const getAllTeamsTool = tool(async () => getAllTeamsUseCase.run(), {
	name: "get_all_teams",
	description: "Get all available teams, including their IDs, names and codes.",
	schema: z.object({}),
});

export const footballTools = [
	getAllCountriesTool,
	getAllLeaguesTool,
	getAllTeamsTool,
];
