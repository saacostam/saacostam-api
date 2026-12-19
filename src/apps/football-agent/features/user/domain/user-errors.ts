import { BaseDomainError, DomainErrorType } from "@/shared/errors/domain";

export class UsernameAlreadyInUseError extends BaseDomainError {
	constructor(ctx: string) {
		super(
			{
				type: DomainErrorType.CONFLICT,
				message: `[${ctx}] Username already in use`,
				userMessage: "Username already in use",
			},
			[
				{
					field: "username",
					message: "Username already in use",
				},
			],
		);

		Object.setPrototypeOf(this, new.target.prototype);
	}
}
