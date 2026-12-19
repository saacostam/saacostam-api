import { GetAllCountriesUseCase } from "@/apps/football-agent/features/country/app";
import { GetAllLeaguesUseCase } from "@/apps/football-agent/features/league/app";
import { GetAllTeamsUseCase } from "@/apps/football-agent/features/team/app";
import { MockFootballClient } from "@/apps/football-agent/shared/clients/infra";

const mockFootballClient = new MockFootballClient();

export const getAllCountriesUseCase = new GetAllCountriesUseCase(
	mockFootballClient,
);

export const getAllLeaguesUseCase = new GetAllLeaguesUseCase(
	mockFootballClient,
);

export const getAllTeamsUseCase = new GetAllTeamsUseCase(mockFootballClient);
