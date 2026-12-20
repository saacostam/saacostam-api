import type {
	FootballClient,
	FootballClientPayload,
} from "@/apps/football-agent/shared/clients/domain";

export interface SearchTeamsUseCaseInput {
	search: string;
}

export class SearchTeamsUseCase {
	constructor(private fbClient: FootballClient) {}

	run({
		search,
	}: SearchTeamsUseCaseInput): Promise<
		FootballClientPayload["getTeams"]["res"]
	> {
		return this.fbClient.getTeams({ search });
	}
}
