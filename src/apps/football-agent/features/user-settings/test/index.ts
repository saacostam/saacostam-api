import { vi } from "vitest";
import type { UserSettingsRepository } from "@/apps/football-agent/features/user-settings/domain";

export function mockUserSettingsRepository() {
	return {
		findByUserId: vi.fn(),
		upsert: vi.fn(),
	} satisfies UserSettingsRepository;
}
