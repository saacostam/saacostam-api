import type { User, UserWithPasswordHash } from "./user";

export interface UserRepository {
	create(user: UserWithPasswordHash): Promise<User>;
	findByUsername(username: string): Promise<User | null>;
	findWithPasswordHashByUsername(
		username: string,
	): Promise<UserWithPasswordHash | null>;
}
