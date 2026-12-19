import { vi } from "vitest";
import type { UserRepository } from "@/apps/football-agent/features/user/domain";

export function mockUserRepository() {
	return {
		create: vi.fn(),
		findByUsername: vi.fn(),
		findWithPasswordHashByUsername: vi.fn(),
	} satisfies UserRepository;
}
