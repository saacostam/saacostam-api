import { describe, expect, it } from "vitest";
import { mockFootballClient } from "@/apps/football-agent/shared/clients/tests";
import { GetAllLeaguesUseCase } from "./get-all-leagues-use-case";

function getUseCase() {
	const fbClient = mockFootballClient();

	const uc = new GetAllLeaguesUseCase(fbClient);

	return {
		fbClient,
		uc,
	};
}

describe("GetAllLeaguesUseCase", () => {
	it("should call getLeagues", async () => {
		const { fbClient, uc } = getUseCase();

		await uc.run();

		expect(fbClient.getLeagues).toHaveBeenCalledOnce();
	});
});
