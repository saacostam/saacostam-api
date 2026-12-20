import { type ZodType, type ZodTypeDef, z } from "zod";
import type { Country } from "@/apps/football-agent/features/country/domain";
import type {
	League,
	WithCountry,
} from "@/apps/football-agent/features/league/domain";
import type { Team } from "@/apps/football-agent/features/team/domain";
import type {
	HttpAdapter,
	HttpResponse,
} from "@/apps/football-agent/shared/adapters/domain";
import type {
	FootballClient,
	FootballClientPayload,
} from "@/apps/football-agent/shared/clients/domain";
import { BaseDomainError, DomainErrorType } from "@/shared/errors/domain";

const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

const pagingSchema = z.object({
	current: z.number(),
	total: z.number(),
});

const apiErrorsSchema = z.union([z.array(z.unknown()), z.record(z.unknown())]);

const countrySchema = z.object({
	name: z.string(),
	code: z.string().nullable().optional(),
	flag: z.string().nullable().optional(),
});

const nullableCountrySchema = z
	.object({
		name: z.string().nullable().optional(),
		code: z.string().nullable().optional(),
		flag: z.string().nullable().optional(),
	})
	.nullable()
	.optional();

const countriesEnvelopeSchema = z.object({
	errors: apiErrorsSchema,
	paging: pagingSchema,
	response: z.array(countrySchema),
});

const leaguesEnvelopeSchema = z.object({
	errors: apiErrorsSchema,
	paging: pagingSchema,
	response: z.array(
		z.object({
			league: z.object({
				id: z.number(),
				name: z.string(),
			}),
			country: nullableCountrySchema,
		}),
	),
});

const teamsEnvelopeSchema = z.object({
	errors: apiErrorsSchema,
	paging: pagingSchema,
	response: z.array(
		z.object({
			team: z.object({
				id: z.number(),
				name: z.string(),
				code: z.string().nullable().optional(),
			}),
		}),
	),
});

type ApiCountry = z.infer<typeof countrySchema>;
type ApiNullableCountry = z.infer<typeof nullableCountrySchema>;
type ApiLeague = z.infer<typeof leaguesEnvelopeSchema>["response"][number];
type ApiTeam = z.infer<typeof teamsEnvelopeSchema>["response"][number];
type ApiErrors = z.infer<typeof apiErrorsSchema>;

interface CacheEntry {
	expiresAt: number;
	value: unknown;
}

function createClientError(ctx: string, message: string): BaseDomainError {
	return new BaseDomainError({
		type: DomainErrorType.SERVER_ERROR,
		message: `[${ctx}] ${message}`,
		userMessage: "Something went wrong",
	});
}

function mapCountry(country: ApiCountry): Country {
	return {
		name: country.name,
		code: country.code ?? "",
		flagUrl: country.flag ?? "",
	};
}

function mapNullableCountry(country: ApiNullableCountry): Country | null {
	if (!country?.name) {
		return null;
	}

	return mapCountry({
		name: country.name,
		code: country.code,
		flag: country.flag,
	});
}

function mapLeague(entry: ApiLeague): WithCountry<League> {
	return {
		id: String(entry.league.id),
		name: entry.league.name,
		country: mapNullableCountry(entry.country),
	};
}

function mapTeam(entry: ApiTeam): Team {
	return {
		id: String(entry.team.id),
		name: entry.team.name,
		code: entry.team.code ?? null,
	};
}

function hasApiErrors(errors: ApiErrors): boolean {
	return Array.isArray(errors)
		? errors.length > 0
		: Object.keys(errors).length > 0;
}

export class ApiFootballClient implements FootballClient {
	private readonly cache = new Map<string, CacheEntry>();

	constructor(private readonly httpAdapter: HttpAdapter) {}

	async getCountries(): Promise<FootballClientPayload["getCountries"]["res"]> {
		const cacheKey = "countries";
		const cached =
			this.getCached<FootballClientPayload["getCountries"]["res"]>(cacheKey);

		if (cached !== undefined) {
			return cached;
		}

		const ctx = "ApiFootballClient.getCountries";
		const response = await this.httpAdapter.get("/countries");
		const payload = this.parseResponse(response, countriesEnvelopeSchema, ctx);
		const result = {
			paging: {
				current: payload.paging.current,
				total: payload.paging.total,
			},
			response: payload.response.map(mapCountry),
		};

		this.setCached(cacheKey, result);

		return result;
	}

	async getLeagues(): Promise<FootballClientPayload["getLeagues"]["res"]> {
		const cacheKey = "leagues";
		const cached =
			this.getCached<FootballClientPayload["getLeagues"]["res"]>(cacheKey);

		if (cached !== undefined) {
			return cached;
		}

		const ctx = "ApiFootballClient.getLeagues";
		const response = await this.httpAdapter.get("/leagues");
		const payload = this.parseResponse(response, leaguesEnvelopeSchema, ctx);
		const result = {
			paging: {
				current: payload.paging.current,
				total: payload.paging.total,
			},
			response: payload.response.map(mapLeague),
		};

		this.setCached(cacheKey, result);

		return result;
	}

	async getTeams({
		search,
	}: {
		search: string;
	}): Promise<FootballClientPayload["getTeams"]["res"]> {
		const trimmedSearch = search.trim();

		if (trimmedSearch.length < 3) {
			throw new BaseDomainError({
				type: DomainErrorType.BAD_REQUEST,
				message:
					"[ApiFootballClient.getTeams] Search must contain at least three characters",
				userMessage: "Search must contain at least three characters",
			});
		}

		const cacheKey = `teams:${trimmedSearch.toLowerCase()}`;
		const cached =
			this.getCached<FootballClientPayload["getTeams"]["res"]>(cacheKey);

		if (cached !== undefined) {
			return cached;
		}

		const ctx = "ApiFootballClient.getTeams";
		const response = await this.httpAdapter.get(
			`/teams?search=${encodeURIComponent(trimmedSearch)}`,
		);
		const payload = this.parseResponse(response, teamsEnvelopeSchema, ctx);
		const result = {
			paging: {
				current: payload.paging.current,
				total: payload.paging.total,
			},
			response: payload.response.map(mapTeam),
		};

		this.setCached(cacheKey, result);

		return result;
	}

	private parseResponse<T extends { errors: ApiErrors }>(
		response: HttpResponse,
		schema: ZodType<T, ZodTypeDef, unknown>,
		ctx: string,
	): T {
		if (response.status < 200 || response.status >= 300) {
			throw createClientError(
				ctx,
				`Request failed with status ${response.status}`,
			);
		}

		const payload = this.httpAdapter.parseBody(response.body, schema, ctx);

		if (hasApiErrors(payload.errors)) {
			throw createClientError(ctx, "API returned errors");
		}

		return payload;
	}

	private getCached<T>(key: string): T | undefined {
		const entry = this.cache.get(key);

		if (entry === undefined) {
			return undefined;
		}

		if (Date.now() >= entry.expiresAt) {
			this.cache.delete(key);
			return undefined;
		}

		return entry.value as T;
	}

	private setCached(key: string, value: unknown): void {
		this.cache.set(key, {
			expiresAt: Date.now() + CACHE_TTL_MS,
			value,
		});
	}
}
