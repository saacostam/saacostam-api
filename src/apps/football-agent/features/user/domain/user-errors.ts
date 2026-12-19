import { BaseDomainError, DomainErrorType } from "@/shared/errors/domain";

export class UsernameAlreadyInUseError extends BaseDomainError {
	constructor() {
		super(
			{
				type: DomainErrorType.CONFLICT,
				message: "[user] Username already in use",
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
