import { afterEach, describe, expect, it, vi } from "vitest";
import { FetchHttpAdapter } from "@/apps/football-agent/shared/adapters/infra";
import { mockHttpAdapter } from "@/apps/football-agent/shared/adapters/test";
import { BaseDomainError, DomainErrorType } from "@/shared/errors/domain";
import { ApiFootballClient } from "./api-football-client";

const headers = new Headers();

function getEnvelope(response: unknown[], paging = { current: 1, total: 1 }) {
	return {
		errors: [],
		paging,
		response,
	};
}

function getClient(body: unknown, status = 200) {
	const httpAdapter = mockHttpAdapter();
	const parser = new FetchHttpAdapter({ baseUrl: "https://example.com" });

	httpAdapter.get.mockResolvedValue({ status, headers, body });
	httpAdapter.parseBody.mockImplementation((responseBody, schema, ctx) =>
		parser.parseBody(responseBody, schema, ctx),
	);

	const client = new ApiFootballClient(httpAdapter);

	return {
		client,
		httpAdapter,
	};
}

async function captureAsyncError(
	action: () => Promise<unknown>,
): Promise<BaseDomainError> {
	try {
		await action();
	} catch (error) {
		expect(error).toBeInstanceOf(BaseDomainError);
		return error as BaseDomainError;
	}

	throw new Error("Expected action to throw");
}

afterEach(() => {
	vi.useRealTimers();
	vi.restoreAllMocks();
});

describe("ApiFootballClient countries", () => {
	it("requests and maps countries, including empty fallbacks", async () => {
		const { client, httpAdapter } = getClient(
			getEnvelope(
				[
					{
						name: "Argentina",
						code: "AR",
						flag: "https://media.api-sports.io/flags/ar.svg",
					},
					{ name: "Brazil", code: null, flag: null },
				],
				{ current: 2, total: 4 },
			),
		);

		const result = await client.getCountries();

		expect(httpAdapter.get).toHaveBeenCalledWith("/countries");
		expect(result).toEqual({
			paging: { current: 2, total: 4 },
			response: [
				{
					name: "Argentina",
					code: "AR",
					flagUrl: "https://media.api-sports.io/flags/ar.svg",
				},
				{ name: "Brazil", code: "", flagUrl: "" },
			],
		});
	});
});

describe("ApiFootballClient leagues", () => {
	it("requests and maps nested league and country data", async () => {
		const { client, httpAdapter } = getClient(
			getEnvelope(
				[
					{
						league: { id: 128, name: "Liga Profesional Argentina" },
						country: {
							name: "Argentina",
							code: "AR",
							flag: "https://media.api-sports.io/flags/ar.svg",
						},
					},
					{
						league: { id: 71, name: "Brasileirão Série A" },
						country: { name: "Brazil", code: null, flag: null },
					},
					{
						league: { id: 999, name: "International League" },
						country: null,
					},
				],
				{ current: 1, total: 3 },
			),
		);

		const result = await client.getLeagues();

		expect(httpAdapter.get).toHaveBeenCalledWith("/leagues");
		expect(result).toEqual({
			paging: { current: 1, total: 3 },
			response: [
				{
					id: "128",
					name: "Liga Profesional Argentina",
					country: {
						name: "Argentina",
						code: "AR",
						flagUrl: "https://media.api-sports.io/flags/ar.svg",
					},
				},
				{
					id: "71",
					name: "Brasileirão Série A",
					country: { name: "Brazil", code: "", flagUrl: "" },
				},
				{
					id: "999",
					name: "International League",
					country: null,
				},
			],
		});
	});

	it("maps a country without a name to null", async () => {
		const { client } = getClient(
			getEnvelope([
				{
					league: { id: 1, name: "International League" },
					country: { name: null, code: null, flag: null },
				},
			]),
		);

		const result = await client.getLeagues();

		expect(result.response[0]?.country).toBeNull();
	});
});

describe("ApiFootballClient teams", () => {
	it("rejects trimmed searches shorter than three characters before requesting", async () => {
		const { client, httpAdapter } = getClient(getEnvelope([]));

		const error = await captureAsyncError(() =>
			client.getTeams({ search: "  ab  " }),
		);

		expect(error).toMatchObject({
			type: DomainErrorType.BAD_REQUEST,
			userMessage: "Search must contain at least three characters",
			message:
				"[ApiFootballClient.getTeams] Search must contain at least three characters",
		});
		expect(httpAdapter.get).not.toHaveBeenCalled();
	});

	it("encodes the search and maps team IDs and nullable codes", async () => {
		const { client, httpAdapter } = getClient(
			getEnvelope(
				[
					{
						team: {
							id: 541,
							name: "Real Madrid",
							code: "RMA",
						},
					},
					{
						team: {
							id: 123,
							name: "Team Without Code",
							code: null,
						},
					},
				],
				{ current: 1, total: 2 },
			),
		);

		const result = await client.getTeams({ search: " Real Madrid " });

		expect(httpAdapter.get).toHaveBeenCalledWith("/teams?search=Real%20Madrid");
		expect(result).toEqual({
			paging: { current: 1, total: 2 },
			response: [
				{ id: "541", name: "Real Madrid", code: "RMA" },
				{ id: "123", name: "Team Without Code", code: null },
			],
		});
	});
});

describe("ApiFootballClient caching", () => {
	it("caches countries, leagues, and successful team searches", async () => {
		vi.useFakeTimers();
		vi.setSystemTime(new Date("2026-12-20T00:00:00.000Z"));

		const { client, httpAdapter } = getClient(getEnvelope([]));

		await client.getCountries();
		await client.getCountries();
		await client.getLeagues();
		await client.getLeagues();
		await client.getTeams({ search: "Boca" });
		await client.getTeams({ search: " BOCA " });

		expect(httpAdapter.get).toHaveBeenCalledTimes(3);
		expect(httpAdapter.parseBody).toHaveBeenCalledTimes(3);
	});

	it("uses distinct cache entries for distinct searches", async () => {
		const { client, httpAdapter } = getClient(getEnvelope([]));

		await client.getTeams({ search: "Boca" });
		await client.getTeams({ search: "River" });

		expect(httpAdapter.get).toHaveBeenNthCalledWith(1, "/teams?search=Boca");
		expect(httpAdapter.get).toHaveBeenNthCalledWith(2, "/teams?search=River");
	});

	it("expires cached entries after 24 hours", async () => {
		vi.useFakeTimers();
		vi.setSystemTime(new Date("2026-12-20T00:00:00.000Z"));

		const { client, httpAdapter } = getClient(getEnvelope([]));

		await client.getCountries();
		vi.advanceTimersByTime(24 * 60 * 60 * 1000 - 1);
		await client.getCountries();

		expect(httpAdapter.get).toHaveBeenCalledOnce();

		vi.advanceTimersByTime(1);
		await client.getCountries();

		expect(httpAdapter.get).toHaveBeenCalledTimes(2);
	});
});

describe("ApiFootballClient errors", () => {
	it("throws a controlled error for non-2xx responses without caching", async () => {
		const { client, httpAdapter } = getClient({}, 503);

		const firstError = await captureAsyncError(() => client.getCountries());
		await captureAsyncError(() => client.getCountries());

		expect(firstError).toMatchObject({
			type: DomainErrorType.SERVER_ERROR,
			userMessage: "Something went wrong",
			message:
				"[ApiFootballClient.getCountries] Request failed with status 503",
		});
		expect(httpAdapter.parseBody).not.toHaveBeenCalled();
		expect(httpAdapter.get).toHaveBeenCalledTimes(2);
	});

	it("throws a controlled error for non-empty API errors without caching", async () => {
		const { client, httpAdapter } = getClient({
			errors: { token: "Invalid API key" },
			paging: { current: 1, total: 1 },
			response: [],
		});

		const error = await captureAsyncError(() => client.getLeagues());
		await captureAsyncError(() => client.getLeagues());

		expect(error).toMatchObject({
			type: DomainErrorType.SERVER_ERROR,
			userMessage: "Something went wrong",
			message: "[ApiFootballClient.getLeagues] API returned errors",
		});
		expect(httpAdapter.get).toHaveBeenCalledTimes(2);
	});

	it("throws a controlled error for invalid payloads without caching", async () => {
		const { client, httpAdapter } = getClient({
			errors: [],
			paging: { current: 1, total: 1 },
			response: [{ team: { id: "541", name: "Real Madrid" } }],
		});

		const error = await captureAsyncError(() =>
			client.getTeams({ search: "Real Madrid" }),
		);
		await captureAsyncError(() => client.getTeams({ search: "Real Madrid" }));

		expect(error).toBeInstanceOf(BaseDomainError);
		expect(error.type).toBe(DomainErrorType.SERVER_ERROR);
		expect(error.message).toContain(
			"[ApiFootballClient.getTeams] Response body validation failed",
		);
		expect(httpAdapter.get).toHaveBeenCalledTimes(2);
	});
});
