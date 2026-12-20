import type { Country } from "@/apps/football-agent/features/country/domain";
import type {
	League,
	WithCountry,
} from "@/apps/football-agent/features/league/domain";
import type { Team } from "@/apps/football-agent/features/team/domain";

export interface FootballClient {
	getCountries(): Promise<FootballClientPayload["getCountries"]["res"]>;
	getLeagues(): Promise<FootballClientPayload["getLeagues"]["res"]>;
	getTeams(input: {
		search: string;
	}): Promise<FootballClientPayload["getTeams"]["res"]>;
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
	getTeams: {
		res: {
			paging: FootballClientPayloadPaging;
			response: Team[];
		};
	};
}

export interface FootballClientPayloadPaging {
	current: number;
	total: number;
}
