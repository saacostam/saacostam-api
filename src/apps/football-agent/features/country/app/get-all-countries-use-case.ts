import type { FootballClient } from "@/apps/football-agent/shared/clients/domain";

export class GetAllCountriesUseCase {
	constructor(private fbClient: FootballClient) {}

	run() {
		return this.fbClient.getCountries();
	}
}
