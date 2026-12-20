import type { Collection, Db } from "mongodb";
import type {
	UserSettings,
	UserSettingsRepository,
} from "@/apps/football-agent/features/user-settings/domain";

interface UserSettingsDocument {
	_id: string;
	timezone?: string | null;
}

export class MongoUserSettingsRepository implements UserSettingsRepository {
	private readonly usersCollection: Collection<UserSettingsDocument>;

	constructor(db: Db) {
		this.usersCollection = db.collection<UserSettingsDocument>("users");
	}

	async findByUserId(userId: string): Promise<UserSettings | null> {
		const user = await this.usersCollection.findOne({ _id: userId });

		if (user === null || typeof user.timezone !== "string") {
			return null;
		}

		return {
			userId: user._id,
			timezone: user.timezone,
		};
	}

	async upsert(userId: string, timezone: string): Promise<UserSettings> {
		await this.usersCollection.updateOne(
			{ _id: userId },
			{ $set: { timezone } },
			{ upsert: true },
		);

		return {
			userId,
			timezone,
		};
	}
}
