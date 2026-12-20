import type { Logger } from "@/apps/football-agent/shared/adapters/domain";

export class ConsoleLogger implements Logger {
	error(
		message: string,
		error?: unknown,
		context?: Record<string, unknown>,
	): void {
		console.error(message, error, context);
	}
}
