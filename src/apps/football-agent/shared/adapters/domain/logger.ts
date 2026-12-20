export interface Logger {
	error(
		message: string,
		error?: unknown,
		context?: Record<string, unknown>,
	): void;
}
