import type { Db } from "mongodb";
import { describe, expect, it, vi } from "vitest";
import { MongoUserSettingsRepository } from "./mongo-user-settings-repository";

interface UserSettingsDocument {
	_id: string;
	timezone?: string | null;
}

function getRepository() {
	const usersCollection = {
		findOne: vi.fn(),
		updateOne: vi.fn().mockResolvedValue({ acknowledged: true }),
	};
	const db = {
		collection: vi.fn().mockReturnValue(usersCollection),
	};
	const repository = new MongoUserSettingsRepository(db as unknown as Db);

	return {
		db,
		repository,
		usersCollection,
	};
}

describe("MongoUserSettingsRepository", () => {
	it("finds user settings", async () => {
		const { db, repository, usersCollection } = getRepository();
		const user: UserSettingsDocument = {
			_id: "user-id",
			timezone: "America/Bogota",
		};
		usersCollection.findOne.mockResolvedValue(user);

		const result = await repository.findByUserId("user-id");

		expect(db.collection).toHaveBeenCalledExactlyOnceWith("users");
		expect(usersCollection.findOne).toHaveBeenCalledExactlyOnceWith({
			_id: "user-id",
		});
		expect(result).toEqual({
			userId: "user-id",
			timezone: "America/Bogota",
		});
	});

	it("returns null when the settings are missing", async () => {
		const { repository, usersCollection } = getRepository();
		usersCollection.findOne.mockResolvedValueOnce(null);
		usersCollection.findOne.mockResolvedValueOnce({ _id: "user-id" });

		await expect(repository.findByUserId("user-id")).resolves.toBeNull();
		await expect(repository.findByUserId("user-id")).resolves.toBeNull();
	});

	it("upserts the timezone on the user document", async () => {
		const { repository, usersCollection } = getRepository();

		const result = await repository.upsert("user-id", "America/Bogota");

		expect(usersCollection.updateOne).toHaveBeenCalledExactlyOnceWith(
			{ _id: "user-id" },
			{ $set: { timezone: "America/Bogota" } },
			{ upsert: true },
		);
		expect(result).toEqual({
			userId: "user-id",
			timezone: "America/Bogota",
		});
	});
});
