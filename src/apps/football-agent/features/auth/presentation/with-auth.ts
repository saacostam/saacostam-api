import type { NextFunction, Request, RequestHandler, Response } from "express";
import type {
	TokenAdapter,
	TokenPayload,
} from "@/apps/football-agent/shared/adapters/domain";
import { BaseDomainError, DomainErrorType } from "@/shared/errors/domain";

export interface AuthenticatedRequest extends Request {
	user: TokenPayload;
}

type AuthenticatedHandler = (
	request: AuthenticatedRequest,
	response: Response,
	next: NextFunction,
) => void | Promise<void>;

function createUnauthorizedError(): BaseDomainError {
	return new BaseDomainError({
		type: DomainErrorType.UNAUTHORIZED,
		message: "[withAuth] Missing or invalid bearer token",
		userMessage: "Unauthorized",
	});
}

export function createWithAuth(
	tokenAdapter: TokenAdapter,
): (handler: AuthenticatedHandler) => RequestHandler {
	return (handler) => {
		return (request, response, next) => {
			const authorization = request.headers.authorization;
			const match = authorization?.match(/^Bearer ([^\s]+)$/i);
			const token = match?.[1];

			if (token === undefined) {
				next(createUnauthorizedError());
				return;
			}

			const payload = tokenAdapter.validateToken(token);

			if (payload === undefined) {
				next(createUnauthorizedError());
				return;
			}

			(request as AuthenticatedRequest).user = payload;

			return handler(request as AuthenticatedRequest, response, next);
		};
	};
}
