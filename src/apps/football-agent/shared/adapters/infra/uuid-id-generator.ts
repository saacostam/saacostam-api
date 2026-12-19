import { v4 as uuid } from "uuid";
import type { IdGenerator } from "@/apps/football-agent/shared/adapters/domain";

export class UuidIdGenerator implements IdGenerator {
	gen(): string {
		return uuid();
	}
}
