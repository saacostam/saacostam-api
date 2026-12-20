import { describe, expect, it } from "vitest";
import { BaseDomainError, DomainErrorType } from "@/shared/errors/domain";
import { LuxonDateAdapter } from "./luxon-date-adapter";

describe("LuxonDateAdapter", () => {
	const adapter = new LuxonDateAdapter();
	const timestamp = Date.UTC(2026, 11, 19, 18);

	it("formats timestamps in UTC by default", () => {
		expect(adapter.toISOString(timestamp)).toBe("2026-12-19T18:00:00Z");
	});

	it("formats timestamps in the requested timezone", () => {
		expect(adapter.toISOString(timestamp, "America/Bogota")).toBe(
			"2026-12-19T13:00:00-05:00",
		);
	});

	it("validates IANA timezone names", () => {
		expect(adapter.isValidTimezone("America/Bogota")).toBe(true);
		expect(adapter.isValidTimezone("UTC")).toBe(true);
		expect(adapter.isValidTimezone("Invalid/Timezone")).toBe(false);
		expect(adapter.isValidTimezone("-05:00")).toBe(false);
	});

	it("throws a server domain error for an invalid date or timezone", () => {
		let error: unknown;

		try {
			adapter.toISOString(timestamp, "Invalid/Timezone");
		} catch (caughtError) {
			error = caughtError;
		}

		expect(error).toBeInstanceOf(BaseDomainError);
		expect(error).toMatchObject({
			type: DomainErrorType.SERVER_ERROR,
			userMessage: "Something went wrong",
		});
	});
});
