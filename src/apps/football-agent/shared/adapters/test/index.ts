import { vi } from "vitest";
import type {
	DateAdapter,
	HttpAdapter,
	IdGenerator,
	Logger,
	PasswordHasher,
	TokenAdapter,
} from "@/apps/football-agent/shared/adapters/domain";

export function mockDateAdapter() {
	return {
		toISOString: vi.fn(),
		isValidTimezone: vi.fn(),
	} satisfies DateAdapter;
}

export function mockHttpAdapter() {
	return {
		get: vi.fn(),
		post: vi.fn(),
		put: vi.fn(),
		patch: vi.fn(),
		delete: vi.fn(),
		parseBody: vi.fn(),
	} satisfies HttpAdapter;
}

export function mockIdGenerator() {
	return {
		gen: vi.fn(),
	} satisfies IdGenerator;
}

export function mockLogger() {
	return {
		error: vi.fn(),
	} satisfies Logger;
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
