export type FixtureStatus =
	| "scheduled"
	| "live"
	| "finished"
	| "postponed"
	| "cancelled";

export interface FixtureScore {
	home: number;
	away: number;
}

export interface Fixture {
	id: string;
	leagueId: string;
	kickoffAt: number;
	status: FixtureStatus;
	homeTeamId: string;
	awayTeamId: string;
	score: FixtureScore | null;
}
