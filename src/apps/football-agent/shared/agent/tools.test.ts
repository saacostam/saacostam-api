import { describe, expect, it, vi } from "vitest";
import { createFootballTools } from "./tools";

const mocks = vi.hoisted(() => ({
	getAllCountriesUseCase: { run: vi.fn() },
	getAllLeaguesUseCase: { run: vi.fn() },
	getTeamFixturesUseCase: { run: vi.fn() },
	getUserTimezoneUseCase: { run: vi.fn() },
	searchTeamsUseCase: { run: vi.fn() },
	setUserTimezoneUseCase: { run: vi.fn() },
}));

vi.mock("@/apps/football-agent/shared/di", () => mocks);

function getTool(name: string) {
	const tool = createFootballTools("user-id").find(
		(candidate) => candidate.name === name,
	);

	if (tool === undefined) {
		throw new Error(`Tool ${name} not found`);
	}

	return tool as unknown as {
		invoke(input: Record<string, unknown>): Promise<unknown>;
	};
}

describe("createFootballTools", () => {
	it("gets the authenticated user's timezone", async () => {
		mocks.getUserTimezoneUseCase.run.mockResolvedValue({
			timezone: "America/Bogota",
		});

		const result = await getTool("get_user_timezone").invoke({});

		expect(mocks.getUserTimezoneUseCase.run).toHaveBeenCalledExactlyOnceWith({
			userId: "user-id",
		});
		expect(result).toEqual({ timezone: "America/Bogota" });
	});

	it("sets the authenticated user's timezone", async () => {
		mocks.setUserTimezoneUseCase.run.mockResolvedValue({
			timezone: "America/Bogota",
		});

		const result = await getTool("set_user_timezone").invoke({
			timezone: "America/Bogota",
		});

		expect(mocks.setUserTimezoneUseCase.run).toHaveBeenCalledExactlyOnceWith({
			userId: "user-id",
			timezone: "America/Bogota",
		});
		expect(result).toEqual({ timezone: "America/Bogota" });
	});
});
