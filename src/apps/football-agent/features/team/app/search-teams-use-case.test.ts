import { describe, expect, it } from "vitest";
import { mockFootballClient } from "@/apps/football-agent/shared/clients/test";
import { SearchTeamsUseCase } from "./search-teams-use-case";

function getUseCase() {
	const fbClient = mockFootballClient();

	const uc = new SearchTeamsUseCase(fbClient);

	return {
		fbClient,
		uc,
	};
}

describe("SearchTeamsUseCase", () => {
	it("should delegate the search input to the client", async () => {
		const { fbClient, uc } = getUseCase();

		await uc.run({ search: "  Real Madrid  " });

		expect(fbClient.getTeams).toHaveBeenCalledOnce();
		expect(fbClient.getTeams).toHaveBeenCalledWith({
			search: "  Real Madrid  ",
		});
	});
});
