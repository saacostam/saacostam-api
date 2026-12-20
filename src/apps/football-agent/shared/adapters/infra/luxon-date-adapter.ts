import { DateTime, IANAZone } from "luxon";
import type { DateAdapter } from "@/apps/football-agent/shared/adapters/domain";
import { BaseDomainError, DomainErrorType } from "@/shared/errors/domain";

export class LuxonDateAdapter implements DateAdapter {
	isValidTimezone(timezone: string): boolean {
		if (timezone.startsWith("+") || timezone.startsWith("-")) {
			return false;
		}

		return IANAZone.isValidZone(timezone);
	}

	toISOString(timestamp: number, timezone = "utc"): string {
		const formatted = DateTime.fromMillis(timestamp, { zone: timezone }).toISO({
			suppressMilliseconds: true,
		});

		if (formatted === null) {
			throw new BaseDomainError({
				type: DomainErrorType.SERVER_ERROR,
				message: "[LuxonDateAdapter.toISOString] Invalid date or timezone",
				userMessage: "Something went wrong",
			});
		}

		return formatted;
	}
}
