import { vi } from "vitest";
import type {
	IdGenerator,
	PasswordHasher,
	TokenAdapter,
} from "@/apps/football-agent/shared/adapters/domain";

export function mockIdGenerator() {
	return {
		gen: vi.fn(),
	} satisfies IdGenerator;
}

export function mockPasswordHasher() {
	return {
		compare: vi.fn(),
		hash: vi.fn(),
	} satisfies PasswordHasher;
}

export function mockTokenAdapter() {
	return {
		getToken: vi.fn(),
		validateToken: vi.fn(),
	} satisfies TokenAdapter;
}
