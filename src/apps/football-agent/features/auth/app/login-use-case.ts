import { InvalidCredentialsError } from "@/apps/football-agent/features/auth/domain";
import type { UserRepository } from "@/apps/football-agent/features/user/domain";
import type {
	PasswordHasher,
	TokenAdapter,
} from "@/apps/football-agent/shared/adapters/domain";

export interface LoginUseCaseInput {
	username: string;
	password: string;
}

export interface LoginUseCaseOutput {
	token: string;
}

export class LoginUseCase {
	constructor(
		private readonly userRepository: UserRepository,
		private readonly passwordHasher: PasswordHasher,
		private readonly tokenAdapter: TokenAdapter,
	) {}

	async run({
		username,
		password,
	}: LoginUseCaseInput): Promise<LoginUseCaseOutput> {
		const user =
			await this.userRepository.findWithPasswordHashByUsername(username);

		if (user === null) {
			throw new InvalidCredentialsError("LoginUseCase.run");
		}

		const isPasswordCorrect = await this.passwordHasher.compare(
			password,
			user.passwordHash,
		);

		if (!isPasswordCorrect) {
			throw new InvalidCredentialsError("LoginUseCase.run");
		}

		return {
			token: this.tokenAdapter.getToken({ userId: user.id }),
		};
	}
}
