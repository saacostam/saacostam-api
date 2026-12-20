import { ZodError, type ZodType, type ZodTypeDef } from "zod";
import type {
	HttpAdapter,
	HttpAdapterConfig,
	HttpResponse,
} from "@/apps/football-agent/shared/adapters/domain";
import { BaseDomainError, DomainErrorType } from "@/shared/errors/domain";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

function createRequestError(message: string): BaseDomainError {
	return new BaseDomainError({
		type: DomainErrorType.SERVER_ERROR,
		message,
		userMessage: "Something went wrong",
	});
}

function buildUrl(baseUrl: string, path: string): string {
	const normalizedBaseUrl = baseUrl.endsWith("/")
		? baseUrl.slice(0, -1)
		: baseUrl;
	const normalizedPath = path.startsWith("/") ? path : `/${path}`;

	return `${normalizedBaseUrl}${normalizedPath}`;
}

function decodeBody(rawBody: string): unknown {
	if (rawBody.length === 0) {
		return undefined;
	}

	try {
		return JSON.parse(rawBody);
	} catch {
		return rawBody;
	}
}

function describeValidationError(error: unknown): string {
	if (error instanceof ZodError) {
		const issue = error.issues[0];

		if (issue === undefined) {
			return "Unknown validation error";
		}

		const path = issue.path.join(".");

		return path.length > 0 ? `${path}: ${issue.message}` : issue.message;
	}

	return error instanceof Error ? error.message : "Unknown validation error";
}

export class FetchHttpAdapter implements HttpAdapter {
	constructor(private readonly config: HttpAdapterConfig) {}

	get(path: string): Promise<HttpResponse> {
		return this.request("GET", path);
	}

	post(path: string, payload?: unknown): Promise<HttpResponse> {
		return this.request("POST", path, payload);
	}

	put(path: string, payload?: unknown): Promise<HttpResponse> {
		return this.request("PUT", path, payload);
	}

	patch(path: string, payload?: unknown): Promise<HttpResponse> {
		return this.request("PATCH", path, payload);
	}

	delete(path: string): Promise<HttpResponse> {
		return this.request("DELETE", path);
	}

	parseBody<T>(
		body: unknown,
		schema: ZodType<T, ZodTypeDef, unknown>,
		ctx: string,
	): T {
		if (body === undefined) {
			throw createRequestError(`[${ctx}] Response body is missing`);
		}

		try {
			return schema.parse(body);
		} catch (error) {
			throw createRequestError(
				`[${ctx}] Response body validation failed: ${describeValidationError(error)}`,
			);
		}
	}

	private async request(
		method: HttpMethod,
		path: string,
		payload?: unknown,
	): Promise<HttpResponse> {
		const ctx = `HttpAdapter.${method.toLowerCase()} ${path}`;

		try {
			const url = buildUrl(this.config.baseUrl, path);
			const headers = new Headers(this.config.headers);
			const init: RequestInit = {
				method,
				headers,
			};

			if (payload !== undefined) {
				const serializedPayload = JSON.stringify(payload);

				if (serializedPayload === undefined) {
					throw new TypeError("Request payload is not JSON-serializable");
				}

				if (!headers.has("content-type")) {
					headers.set("content-type", "application/json");
				}

				init.body = serializedPayload;
			}

			const response = await fetch(url, init);
			const body = decodeBody(await response.text());

			return {
				status: response.status,
				headers: response.headers,
				body,
			};
		} catch {
			throw createRequestError(`[${ctx}] Request failed`);
		}
	}
}
