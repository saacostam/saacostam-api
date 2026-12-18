import type { FootballClient } from "@/apps/football-agent/shared/clients/domain";

export class GetAllLeaguesUseCase {
	constructor(private fbClient: FootballClient) {}

	run() {
		return this.fbClient.getLeagues();
	}
}
