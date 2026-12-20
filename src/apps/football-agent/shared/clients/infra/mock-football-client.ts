import type { Country } from "@/apps/football-agent/features/country/domain";
import type { Fixture } from "@/apps/football-agent/features/fixture/domain";
import type {
	League,
	WithCountry,
} from "@/apps/football-agent/features/league/domain";
import type { Team } from "@/apps/football-agent/features/team/domain";
import type {
	FootballClient,
	FootballClientPayload,
} from "@/apps/football-agent/shared/clients/domain";

const argentina: Country = {
	name: "Argentina",
	code: "AR",
	flagUrl: "https://flagcdn.com/w320/ar.png",
};

const brazil: Country = {
	name: "Brazil",
	code: "BR",
	flagUrl: "https://flagcdn.com/w320/br.png",
};

const france: Country = {
	name: "France",
	code: "FR",
	flagUrl: "https://flagcdn.com/w320/fr.png",
};

const spain: Country = {
	name: "Spain",
	code: "ES",
	flagUrl: "https://flagcdn.com/w320/es.png",
};

const countries: Country[] = [argentina, brazil, france, spain];

const leagues: WithCountry<League>[] = [
	{
		id: "128",
		name: "Liga Profesional Argentina",
		country: argentina,
	},
	{
		id: "71",
		name: "Brasileirão Série A",
		country: brazil,
	},
	{
		id: "61",
		name: "Ligue 1",
		country: france,
	},
	{
		id: "140",
		name: "La Liga",
		country: spain,
	},
];

const teams: Team[] = [
	{
		id: "451",
		name: "Boca Juniors",
		code: "BOC",
	},
	{
		id: "127",
		name: "Flamengo",
		code: "FLA",
	},
	{
		id: "85",
		name: "Paris Saint Germain",
		code: "PSG",
	},
	{
		id: "541",
		name: "Real Madrid",
		code: "RMA",
	},
];

const teamLeagueIds = new Map([
	["451", "128"],
	["127", "71"],
	["85", "61"],
	["541", "140"],
]);

function getKickoffTimestamp(daysFromNow: number): number {
	const now = new Date();

	return Date.UTC(
		now.getUTCFullYear(),
		now.getUTCMonth(),
		now.getUTCDate() + daysFromNow,
		18,
	);
}

function buildTeamFixtures({
	teamId,
	limit,
	direction,
}: {
	teamId: string;
	limit: number;
	direction: "recent" | "upcoming";
}): Fixture[] {
	const team = teams.find((candidate) => candidate.id === teamId);
	const leagueId = teamLeagueIds.get(teamId);

	if (team === undefined || leagueId === undefined) {
		return [];
	}

	const opponents = teams.filter((candidate) => candidate.id !== teamId);
	const isUpcoming = direction === "upcoming";

	return Array.from({ length: limit }, (_, index): Fixture => {
		const opponent = opponents[index % opponents.length] ?? team;
		const isHome = index % 2 === 0;

		return {
			id: `mock-${teamId}-${direction}-${index + 1}`,
			leagueId,
			kickoffAt: getKickoffTimestamp(isUpcoming ? index + 1 : -(index + 1)),
			status: isUpcoming ? "scheduled" : "finished",
			homeTeamId: isHome ? team.id : opponent.id,
			awayTeamId: isHome ? opponent.id : team.id,
			score: isUpcoming ? null : { home: (index + 1) % 4, away: index % 3 },
		};
	});
}

export class MockFootballClient implements FootballClient {
	async getCountries(): Promise<FootballClientPayload["getCountries"]["res"]> {
		return {
			paging: {
				current: 1,
				total: 1,
			},
			response: countries,
		};
	}

	async getLeagues(): Promise<FootballClientPayload["getLeagues"]["res"]> {
		return {
			paging: {
				current: 1,
				total: 1,
			},
			response: leagues,
		};
	}

	async getTeams({
		search,
	}: {
		search: string;
	}): Promise<FootballClientPayload["getTeams"]["res"]> {
		const normalizedSearch = search.trim().toLowerCase();

		return {
			paging: {
				current: 1,
				total: 1,
			},
			response: teams.filter((team) =>
				[team.name, team.code ?? ""].some((value) =>
					value.toLowerCase().includes(normalizedSearch),
				),
			),
		};
	}

	async getRecentTeamFixtures(input: {
		teamId: string;
		limit: number;
	}): Promise<FootballClientPayload["getRecentTeamFixtures"]["res"]> {
		return {
			paging: {
				current: 1,
				total: 1,
			},
			response: buildTeamFixtures({ ...input, direction: "recent" }),
		};
	}

	async getUpcomingTeamFixtures(input: {
		teamId: string;
		limit: number;
	}): Promise<FootballClientPayload["getUpcomingTeamFixtures"]["res"]> {
		return {
			paging: {
				current: 1,
				total: 1,
			},
			response: buildTeamFixtures({ ...input, direction: "upcoming" }),
		};
	}
}
