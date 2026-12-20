import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { BaseDomainError, DomainErrorType } from "@/shared/errors/domain";
import { FetchHttpAdapter } from "./fetch-http-adapter";

function getFetchMock() {
	const fetchMock = vi.fn();
	vi.stubGlobal("fetch", fetchMock);

	return fetchMock;
}

function getAdapter(
	config: { baseUrl?: string; headers?: Record<string, string> } = {},
) {
	return new FetchHttpAdapter({
		baseUrl: config.baseUrl ?? "https://example.com",
		headers: config.headers,
	});
}

function getHeaders(init: RequestInit | undefined): Record<string, string> {
	return Object.fromEntries((init?.headers as Headers).entries());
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

function captureSyncError(action: () => unknown): BaseDomainError {
	try {
		action();
	} catch (error) {
		expect(error).toBeInstanceOf(BaseDomainError);
		return error as BaseDomainError;
	}

	throw new Error("Expected action to throw");
}

afterEach(() => {
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
});

describe("FetchHttpAdapter requests", () => {
	it("normalizes the URL and applies static headers to GET requests", async () => {
		const fetchMock = getFetchMock().mockResolvedValue(
			new Response(JSON.stringify({ response: [] }), {
				status: 200,
				headers: { "x-response": "value" },
			}),
		);
		const adapter = getAdapter({
			baseUrl: "https://example.com/api/",
			headers: { authorization: "Bearer token" },
		});

		const response = await adapter.get("teams?league=1");

		const [url, init] = fetchMock.mock.calls[0] ?? [];
		expect(url).toBe("https://example.com/api/teams?league=1");
		expect(init).toMatchObject({ method: "GET" });
		expect(init).not.toHaveProperty("body");
		expect(getHeaders(init)).toEqual({ authorization: "Bearer token" });
		expect(response.status).toBe(200);
		expect(response.headers.get("x-response")).toBe("value");
		expect(response.body).toEqual({ response: [] });
	});

	it("serializes JSON payloads and adds the JSON content type", async () => {
		const fetchMock = getFetchMock().mockResolvedValue(
			new Response(null, { status: 201 }),
		);
		const adapter = getAdapter({
			headers: { authorization: "Bearer token" },
		});

		const response = await adapter.post("/teams", { name: "Boca Juniors" });

		const [, init] = fetchMock.mock.calls[0] ?? [];
		expect(init).toMatchObject({
			method: "POST",
			body: JSON.stringify({ name: "Boca Juniors" }),
		});
		expect(getHeaders(init)).toEqual({
			authorization: "Bearer token",
			"content-type": "application/json",
		});
		expect(response.status).toBe(201);
		expect(response.body).toBeUndefined();
	});

	it("preserves an explicitly configured content type", async () => {
		const fetchMock = getFetchMock().mockResolvedValue(
			new Response(null, { status: 204 }),
		);
		const adapter = getAdapter({
			headers: { "content-type": "application/vnd.api+json" },
		});

		await adapter.patch("/teams/1", { name: "Boca Juniors" });

		const [, init] = fetchMock.mock.calls[0] ?? [];
		expect(getHeaders(init)).toEqual({
			"content-type": "application/vnd.api+json",
		});
	});

	it("uses PUT and DELETE for their corresponding methods", async () => {
		const fetchMock = getFetchMock().mockImplementation(
			async () => new Response(null, { status: 204 }),
		);
		const adapter = getAdapter();

		await adapter.put("/teams/1", { name: "Boca Juniors" });
		await adapter.delete("/teams/1");

		expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({ method: "PUT" });
		expect(fetchMock.mock.calls[1]?.[1]).toMatchObject({ method: "DELETE" });
		expect(fetchMock.mock.calls[1]?.[1]).not.toHaveProperty("body");
	});
});

describe("FetchHttpAdapter responses", () => {
	it("returns non-success responses without throwing or mapping them", async () => {
		getFetchMock().mockResolvedValue(
			new Response(JSON.stringify({ message: "Conflict" }), {
				status: 409,
			}),
		);
		const adapter = getAdapter();

		const response = await adapter.get("/teams");

		expect(response.status).toBe(409);
		expect(response.body).toEqual({ message: "Conflict" });
	});

	it("keeps non-JSON and malformed JSON response bodies as text", async () => {
		const fetchMock = getFetchMock();
		fetchMock.mockResolvedValueOnce(
			new Response("plain text", { status: 200 }),
		);
		fetchMock.mockResolvedValueOnce(
			new Response("{malformed", {
				status: 200,
				headers: { "content-type": "application/json" },
			}),
		);
		const adapter = getAdapter();

		const plainTextResponse = await adapter.get("/teams");
		const malformedResponse = await adapter.get("/leagues");

		expect(plainTextResponse.body).toBe("plain text");
		expect(malformedResponse.body).toBe("{malformed");
	});
});

describe("FetchHttpAdapter.parseBody", () => {
	const teamsSchema = z.object({
		response: z.array(z.object({ id: z.string(), name: z.string() })),
	});

	it("validates and returns the typed response body", async () => {
		getFetchMock().mockResolvedValue(
			new Response(
				JSON.stringify({ response: [{ id: "1", name: "Boca Juniors" }] }),
				{ status: 200 },
			),
		);
		const adapter = getAdapter();
		const response = await adapter.get("/teams");

		const result = adapter.parseBody(
			response.body,
			teamsSchema,
			"GetTeamsClient.getTeams",
		);

		expect(result).toEqual({
			response: [{ id: "1", name: "Boca Juniors" }],
		});
	});

	it("supports schemas whose input and output types differ", async () => {
		getFetchMock().mockResolvedValue(
			new Response(JSON.stringify({ count: "2" }), { status: 200 }),
		);
		const adapter = getAdapter();
		const response = await adapter.get("/teams");
		const countSchema = z.object({
			count: z.string().transform((value) => Number(value)),
		});

		const result: { count: number } = adapter.parseBody(
			response.body,
			countSchema,
			"GetTeamsClient.getTeams",
		);

		expect(result).toEqual({ count: 2 });
	});

	it("throws a controlled error when the body is missing", async () => {
		getFetchMock().mockResolvedValue(new Response(null, { status: 204 }));
		const adapter = getAdapter();
		const response = await adapter.get("/teams");

		const error = captureSyncError(() =>
			adapter.parseBody(response.body, teamsSchema, "GetTeamsClient.getTeams"),
		);

		expect(error.type).toBe(DomainErrorType.SERVER_ERROR);
		expect(error.userMessage).toBe("Something went wrong");
		expect(error.message).toBe(
			"[GetTeamsClient.getTeams] Response body is missing",
		);
	});

	it("throws a controlled error when validation fails", async () => {
		getFetchMock().mockResolvedValue(
			new Response(JSON.stringify({ response: [{ id: 1 }] }), {
				status: 200,
			}),
		);
		const adapter = getAdapter();
		const response = await adapter.get("/teams");

		const error = captureSyncError(() =>
			adapter.parseBody(response.body, teamsSchema, "GetTeamsClient.getTeams"),
		);

		expect(error.type).toBe(DomainErrorType.SERVER_ERROR);
		expect(error.message).toBe(
			"[GetTeamsClient.getTeams] Response body validation failed: response.0.id: Expected string, received number",
		);
	});
});

describe("FetchHttpAdapter errors", () => {
	it("wraps fetch failures in a controlled domain error", async () => {
		getFetchMock().mockRejectedValue(new Error("network down"));
		const adapter = getAdapter();

		const error = await captureAsyncError(() => adapter.get("/teams"));

		expect(error.type).toBe(DomainErrorType.SERVER_ERROR);
		expect(error.message).toBe("[HttpAdapter.get /teams] Request failed");
	});

	it("wraps response body read failures in a controlled domain error", async () => {
		getFetchMock().mockResolvedValue({
			status: 200,
			headers: new Headers(),
			text: vi.fn().mockRejectedValue(new Error("body read failed")),
		});
		const adapter = getAdapter();

		const error = await captureAsyncError(() => adapter.get("/teams"));

		expect(error).toBeInstanceOf(BaseDomainError);
		expect(error.message).toBe("[HttpAdapter.get /teams] Request failed");
	});

	it("wraps payload serialization failures and does not call fetch", async () => {
		const fetchMock = getFetchMock();
		const adapter = getAdapter();
		const payload: { self?: unknown } = {};
		payload.self = payload;

		const error = await captureAsyncError(() =>
			adapter.post("/teams", payload),
		);

		expect(error.type).toBe(DomainErrorType.SERVER_ERROR);
		expect(error.message).toBe("[HttpAdapter.post /teams] Request failed");
		expect(fetchMock).not.toHaveBeenCalled();
	});
});
