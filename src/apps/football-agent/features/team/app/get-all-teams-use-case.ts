import type { FootballClient } from "@/apps/football-agent/shared/clients/domain";

export class GetAllTeamsUseCase {
	constructor(private fbClient: FootballClient) {}

	run() {
		return this.fbClient.getTeams();
	}
}
