import type { ZodType, ZodTypeDef } from "zod";

export interface HttpAdapterConfig {
	baseUrl: string;
	headers?: Record<string, string>;
}

export interface HttpResponse {
	readonly status: number;
	readonly headers: Headers;
	readonly body?: unknown;
}

export interface HttpAdapter {
	get(path: string): Promise<HttpResponse>;
	post(path: string, payload?: unknown): Promise<HttpResponse>;
	put(path: string, payload?: unknown): Promise<HttpResponse>;
	patch(path: string, payload?: unknown): Promise<HttpResponse>;
	delete(path: string): Promise<HttpResponse>;
	parseBody<T>(
		body: unknown,
		schema: ZodType<T, ZodTypeDef, unknown>,
		ctx: string,
	): T;
}
