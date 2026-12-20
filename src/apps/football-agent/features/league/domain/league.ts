import type { Country } from "@/apps/football-agent/features/country/domain";

export interface League {
	id: string;
	name: string;
}

export type WithCountry<T> = T & {
	country: Country | null;
};
