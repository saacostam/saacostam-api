import {
	UsernameAlreadyInUseError,
	type UserRepository,
} from "@/apps/football-agent/features/user/domain";
import type {
	IdGenerator,
	PasswordHasher,
} from "@/apps/football-agent/shared/adapters/domain";

export interface SignUpUseCaseInput {
	username: string;
	password: string;
}

export class SignUpUseCase {
	constructor(
		private readonly userRepository: UserRepository,
		private readonly passwordHasher: PasswordHasher,
		private readonly idGenerator: IdGenerator,
	) {}

	async run({ username, password }: SignUpUseCaseInput): Promise<void> {
		const existingUser = await this.userRepository.findByUsername(username);

		if (existingUser !== null) {
			throw new UsernameAlreadyInUseError("SignUpUseCase.run");
		}

		const passwordHash = await this.passwordHasher.hash(password);

		await this.userRepository.create({
			id: this.idGenerator.gen(),
			username,
			passwordHash,
		});
	}
}
