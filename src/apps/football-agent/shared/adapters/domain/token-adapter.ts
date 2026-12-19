export interface TokenPayload {
	userId: string;
}

export interface TokenAdapter {
	getToken(payload: TokenPayload): string;
	validateToken(token: string): TokenPayload | undefined;
}
