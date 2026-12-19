import { sign, verify } from "jsonwebtoken";
import type {
	TokenAdapter,
	TokenPayload,
} from "@/apps/football-agent/shared/adapters/domain";
import { CoreConfig } from "@/shared/config";

const SECRET = CoreConfig.FOOTBALL_AGENT_JWT_SECRET;

export class JwtTokenAdapter implements TokenAdapter {
	getToken(payload: TokenPayload): string {
		return sign(payload, SECRET, { expiresIn: "1h" });
	}

	validateToken(token: string): TokenPayload | undefined {
		try {
			const payload = verify(token, SECRET);

			if (
				typeof payload === "object" &&
				payload !== null &&
				typeof payload.userId === "string"
			) {
				return { userId: payload.userId };
			}

			return undefined;
		} catch {
			return undefined;
		}
	}
}
