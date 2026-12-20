import type { UserSettings } from "./user-settings";

export interface UserSettingsRepository {
	findByUserId(userId: string): Promise<UserSettings | null>;
	upsert(userId: string, timezone: string): Promise<UserSettings>;
}
