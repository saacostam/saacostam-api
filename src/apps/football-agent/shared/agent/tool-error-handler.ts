import type { Logger } from "@/apps/football-agent/shared/adapters/domain";
import { BaseDomainError } from "@/shared/errors/domain";

interface ToolErrorContext {
	type: string;
	message: string;
	errors?: Array<{
		field: string;
		message: string;
	}>;
}

const INTERNAL_TOOL_ERROR: ToolErrorContext = {
	type: "Internal Error",
	message: "The tool failed unexpectedly. Please try again later.",
};

export function createToolErrorMessage(
	error: unknown,
	toolName: string,
	logger: Logger,
): string {
	if (error instanceof BaseDomainError) {
		return JSON.stringify({
			error: {
				type: error.type,
				message: error.userMessage,
				errors: error.errors,
			} satisfies ToolErrorContext,
		});
	}

	logger.error("Unexpected football agent tool error", error, { toolName });

	return JSON.stringify({
		error: INTERNAL_TOOL_ERROR,
	});
}
