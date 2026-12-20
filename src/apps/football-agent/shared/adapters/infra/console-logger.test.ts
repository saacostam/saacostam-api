import { afterEach, describe, expect, it, vi } from "vitest";
import { ConsoleLogger } from "./console-logger";

afterEach(() => {
	vi.restoreAllMocks();
});

describe("ConsoleLogger", () => {
	it("logs errors with their context", () => {
		const consoleError = vi
			.spyOn(console, "error")
			.mockImplementation(() => {});
		const logger = new ConsoleLogger();
		const error = new Error("Failure");

		logger.error("Unexpected error", error, { toolName: "test_tool" });

		expect(consoleError).toHaveBeenCalledExactlyOnceWith(
			"Unexpected error",
			error,
			{
				toolName: "test_tool",
			},
		);
	});
});
