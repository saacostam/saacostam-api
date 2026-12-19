import { type Collection, type Db, MongoServerError } from "mongodb";
import {
	type User,
	UsernameAlreadyInUseError,
	type UserRepository,
	type UserWithPasswordHash,
} from "@/apps/football-agent/features/user/domain";

interface UserDocument {
	_id: string;
	username: string;
	passwordHash: string;
}

export class MongoUserRepository implements UserRepository {
	private readonly usersCollection: Collection<UserDocument>;
	private usernameIndex: Promise<string> | undefined;

	constructor(db: Db) {
		this.usersCollection = db.collection<UserDocument>("users");
	}

	async create(user: UserWithPasswordHash): Promise<User> {
		await this.ensureUsernameIndex();

		try {
			await this.usersCollection.insertOne({
				_id: user.id,
				username: user.username,
				passwordHash: user.passwordHash,
			});
		} catch (error) {
			if (error instanceof MongoServerError && error.code === 11000) {
				throw new UsernameAlreadyInUseError("MongoUserRepository.create");
			}

			throw error;
		}

		return {
			id: user.id,
			username: user.username,
		};
	}

	async findByUsername(username: string): Promise<User | null> {
		const user = await this.usersCollection.findOne({ username });

		if (user === null) {
			return null;
		}

		return {
			id: user._id,
			username: user.username,
		};
	}

	async findWithPasswordHashByUsername(
		username: string,
	): Promise<UserWithPasswordHash | null> {
		const user = await this.usersCollection.findOne({ username });

		if (user === null) {
			return null;
		}

		return {
			id: user._id,
			username: user.username,
			passwordHash: user.passwordHash,
		};
	}

	private ensureUsernameIndex(): Promise<string> {
		if (this.usernameIndex === undefined) {
			this.usernameIndex = this.usersCollection.createIndex(
				{ username: 1 },
				{ unique: true },
			);
		}

		return this.usernameIndex;
	}
}
