import { describe, expect, it } from "vitest";
import { mockFootballClient } from "@/apps/football-agent/shared/clients/tests";
import { GetAllCountriesUseCase } from "./get-all-countries-use-case";

function getUseCase() {
	const fbClient = mockFootballClient();

	const uc = new GetAllCountriesUseCase(fbClient);

	return {
		fbClient,
		uc,
	};
}

describe("GetAllCountriesUseCase", () => {
	it("should call getCountries", async () => {
		const { fbClient, uc } = getUseCase();

		await uc.run();

		expect(fbClient.getCountries).toHaveBeenCalledOnce();
	});
});
