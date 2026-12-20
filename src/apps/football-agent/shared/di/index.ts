import {
	LoginUseCase,
	SignUpUseCase,
} from "@/apps/football-agent/features/auth/app";
import { createWithAuth } from "@/apps/football-agent/features/auth/presentation/with-auth";
import { GetAllCountriesUseCase } from "@/apps/football-agent/features/country/app";
import { GetTeamFixturesUseCase } from "@/apps/football-agent/features/fixture/app";
import { GetAllLeaguesUseCase } from "@/apps/football-agent/features/league/app";
import { SearchTeamsUseCase } from "@/apps/football-agent/features/team/app";
import { MongoUserRepository } from "@/apps/football-agent/features/user/infra";
import {
	GetUserTimezoneUseCase,
	SetUserTimezoneUseCase,
} from "@/apps/football-agent/features/user-settings/app";
import { MongoUserSettingsRepository } from "@/apps/football-agent/features/user-settings/infra";
import {
	BcryptPasswordHasher,
	ConsoleLogger,
	JwtTokenAdapter,
	LuxonDateAdapter,
	UuidIdGenerator,
} from "@/apps/football-agent/shared/adapters/infra";
import { MockFootballClient } from "@/apps/football-agent/shared/clients/infra";
import { footballAgentDb } from "@/apps/football-agent/shared/mongo";

const dateAdapter = new LuxonDateAdapter();
export const logger = new ConsoleLogger();

const footballClient = new MockFootballClient();

const userRepository = new MongoUserRepository(footballAgentDb);
const userSettingsRepository = new MongoUserSettingsRepository(footballAgentDb);

const passwordHasher = new BcryptPasswordHasher();
const idGenerator = new UuidIdGenerator();
const tokenAdapter = new JwtTokenAdapter();

export const withAuth = createWithAuth(tokenAdapter);

export const getAllCountriesUseCase = new GetAllCountriesUseCase(
	footballClient,
);

export const getAllLeaguesUseCase = new GetAllLeaguesUseCase(footballClient);

export const searchTeamsUseCase = new SearchTeamsUseCase(footballClient);

export const getTeamFixturesUseCase = new GetTeamFixturesUseCase(
	footballClient,
	dateAdapter,
);

export const getUserTimezoneUseCase = new GetUserTimezoneUseCase(
	userSettingsRepository,
);

export const setUserTimezoneUseCase = new SetUserTimezoneUseCase(
	userSettingsRepository,
	dateAdapter,
);

export const signUpUseCase = new SignUpUseCase(
	userRepository,
	passwordHasher,
	idGenerator,
);

export const loginUseCase = new LoginUseCase(
	userRepository,
	passwordHasher,
	tokenAdapter,
);
