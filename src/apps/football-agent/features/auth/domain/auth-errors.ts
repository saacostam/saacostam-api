import { BaseDomainError, DomainErrorType } from "@/shared/errors/domain";

export class InvalidCredentialsError extends BaseDomainError {
	constructor(ctx: string) {
		super({
			type: DomainErrorType.BAD_REQUEST,
			message: `[${ctx}] Invalid login credentials`,
			userMessage: "Invalid login credentials",
		});

		Object.setPrototypeOf(this, new.target.prototype);
	}
}
