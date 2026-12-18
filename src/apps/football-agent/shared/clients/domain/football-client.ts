import type { Country } from "@/apps/football-agent/features/country/domain";
import type {
	League,
	WithCountry,
} from "@/apps/football-agent/features/league/domain";

export interface FootballClient {
	getCountries(): Promise<FootballClientPayload["getCountries"]["res"]>;
	getLeagues(): Promise<FootballClientPayload["getLeagues"]["res"]>;
}

export interface FootballClientPayload {
	getCountries: {
		res: {
			paging: FootballClientPayloadPaging;
			response: Country[];
		};
	};
	getLeagues: {
		res: {
			paging: FootballClientPayloadPaging;
			response: WithCountry<League>[];
		};
	};
}

export interface FootballClientPayloadPaging {
	current: number;
	total: number;
}
