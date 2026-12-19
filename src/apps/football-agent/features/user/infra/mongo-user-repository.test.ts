import { type Db, MongoServerError } from "mongodb";
import { describe, expect, it, vi } from "vitest";
import { UsernameAlreadyInUseError } from "@/apps/football-agent/features/user/domain";
import { MongoUserRepository } from "./mongo-user-repository";

interface UserDocument {
	_id: string;
	username: string;
	passwordHash: string;
}

function getRepository() {
	const usersCollection = {
		createIndex: vi.fn().mockResolvedValue("username_1"),
		findOne: vi.fn(),
		insertOne: vi.fn().mockResolvedValue({
			acknowledged: true,
			insertedId: "user-id",
		}),
	};
	const db = {
		collection: vi.fn().mockReturnValue(usersCollection),
	};
	const repository = new MongoUserRepository(db as unknown as Db);

	return {
		db,
		repository,
		usersCollection,
	};
}

describe("MongoUserRepository", () => {
	it("creates the unique username index and inserts the user", async () => {
		const { db, repository, usersCollection } = getRepository();
		const user = {
			id: "user-id",
			username: "username",
			passwordHash: "password-hash",
		};

		const result = await repository.create(user);

		expect(db.collection).toHaveBeenCalledExactlyOnceWith("users");
		expect(usersCollection.createIndex).toHaveBeenCalledExactlyOnceWith(
			{ username: 1 },
			{ unique: true },
		);
		expect(usersCollection.insertOne).toHaveBeenCalledExactlyOnceWith({
			_id: "user-id",
			username: "username",
			passwordHash: "password-hash",
		});
		expect(
			usersCollection.insertOne.mock.invocationCallOrder[0],
		).toBeGreaterThan(usersCollection.createIndex.mock.invocationCallOrder[0]);
		expect(result).toEqual({ id: "user-id", username: "username" });
	});

	it("creates the unique username index only once", async () => {
		const { repository, usersCollection } = getRepository();

		await repository.create({
			id: "first-user-id",
			username: "first-user",
			passwordHash: "password-hash",
		});
		await repository.create({
			id: "second-user-id",
			username: "second-user",
			passwordHash: "password-hash",
		});

		expect(usersCollection.createIndex).toHaveBeenCalledOnce();
	});

	it("translates Mongo duplicate-key errors to a username conflict", async () => {
		const { repository, usersCollection } = getRepository();
		const duplicateKeyError = new MongoServerError({
			message: "E11000 duplicate key error",
		});
		duplicateKeyError.code = 11000;
		usersCollection.insertOne.mockRejectedValue(duplicateKeyError);

		await expect(
			repository.create({
				id: "user-id",
				username: "username",
				passwordHash: "password-hash",
			}),
		).rejects.toBeInstanceOf(UsernameAlreadyInUseError);
	});

	it("rethrows unrelated Mongo errors", async () => {
		const { repository, usersCollection } = getRepository();
		const error = new Error("Mongo write failed");
		usersCollection.insertOne.mockRejectedValue(error);

		await expect(
			repository.create({
				id: "user-id",
				username: "username",
				passwordHash: "password-hash",
			}),
		).rejects.toBe(error);
	});

	it("finds a user without exposing the password hash", async () => {
		const { repository, usersCollection } = getRepository();
		const user: UserDocument = {
			_id: "user-id",
			username: "username",
			passwordHash: "password-hash",
		};
		usersCollection.findOne.mockResolvedValue(user);

		const result = await repository.findByUsername("username");

		expect(usersCollection.findOne).toHaveBeenCalledExactlyOnceWith({
			username: "username",
		});
		expect(result).toEqual({ id: "user-id", username: "username" });
		expect(result).not.toHaveProperty("passwordHash");
	});

	it("returns null when a user is not found", async () => {
		const { repository, usersCollection } = getRepository();
		usersCollection.findOne.mockResolvedValue(null);

		await expect(repository.findByUsername("username")).resolves.toBeNull();
		await expect(
			repository.findWithPasswordHashByUsername("username"),
		).resolves.toBeNull();
	});

	it("finds a user with the password hash for authentication", async () => {
		const { repository, usersCollection } = getRepository();
		const user: UserDocument = {
			_id: "user-id",
			username: "username",
			passwordHash: "password-hash",
		};
		usersCollection.findOne.mockResolvedValue(user);

		const result = await repository.findWithPasswordHashByUsername("username");

		expect(result).toEqual({
			id: "user-id",
			username: "username",
			passwordHash: "password-hash",
		});
	});
});
