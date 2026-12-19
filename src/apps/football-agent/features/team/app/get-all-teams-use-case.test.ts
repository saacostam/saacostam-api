import { describe, expect, it } from "vitest";
import { mockFootballClient } from "@/apps/football-agent/shared/clients/test";
import { GetAllTeamsUseCase } from "./get-all-teams-use-case";

function getUseCase() {
	const fbClient = mockFootballClient();

	const uc = new GetAllTeamsUseCase(fbClient);

	return {
		fbClient,
		uc,
	};
}

describe("GetAllTeamsUseCase", () => {
	it("should call getTeams", async () => {
		const { fbClient, uc } = getUseCase();

		await uc.run();

		expect(fbClient.getTeams).toHaveBeenCalledOnce();
	});
});
