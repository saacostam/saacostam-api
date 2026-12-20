import { describe, expect, it } from "vitest";
import { mockLogger } from "@/apps/football-agent/shared/adapters/test";
import { BaseDomainError, DomainErrorType } from "@/shared/errors/domain";
import { createToolErrorMessage } from "./tool-error-handler";

describe("createToolErrorMessage", () => {
	it("formats known domain errors with safe structured context", () => {
		const logger = mockLogger();
		const error = new BaseDomainError(
			{
				type: DomainErrorType.CONFLICT,
				message: "[UseCase] Internal developer details",
				userMessage: "A timezone must be configured first.",
			},
			[
				{
					field: "timezone",
					message: "Required",
				},
			],
		);

		const result = createToolErrorMessage(error, "test_tool", logger);

		expect(JSON.parse(result)).toEqual({
			error: {
				type: DomainErrorType.CONFLICT,
				message: "A timezone must be configured first.",
				errors: [
					{
						field: "timezone",
						message: "Required",
					},
				],
			},
		});
		expect(result).not.toContain("Internal developer details");
		expect(logger.error).not.toHaveBeenCalled();
	});

	it("returns a generic message and logs unexpected errors", () => {
		const logger = mockLogger();
		const error = new Error("Provider secret details");

		const result = createToolErrorMessage(error, "test_tool", logger);

		expect(JSON.parse(result)).toEqual({
			error: {
				type: "Internal Error",
				message: "The tool failed unexpectedly. Please try again later.",
			},
		});
		expect(result).not.toContain("Provider secret details");
		expect(logger.error).toHaveBeenCalledExactlyOnceWith(
			"Unexpected football agent tool error",
			error,
			{ toolName: "test_tool" },
		);
	});
});
