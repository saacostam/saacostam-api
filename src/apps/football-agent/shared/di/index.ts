import {
	LoginUseCase,
	SignUpUseCase,
} from "@/apps/football-agent/features/auth/app";
import { createWithAuth } from "@/apps/football-agent/features/auth/presentation/with-auth";
import { GetAllCountriesUseCase } from "@/apps/football-agent/features/country/app";
import { GetAllLeaguesUseCase } from "@/apps/football-agent/features/league/app";
import { SearchTeamsUseCase } from "@/apps/football-agent/features/team/app";
import { MongoUserRepository } from "@/apps/football-agent/features/user/infra";
import {
	BcryptPasswordHasher,
	FetchHttpAdapter,
	JwtTokenAdapter,
	UuidIdGenerator,
} from "@/apps/football-agent/shared/adapters/infra";
import { ApiFootballClient } from "@/apps/football-agent/shared/clients/infra";
import { footballAgentDb } from "@/apps/football-agent/shared/mongo";
import { CoreConfig } from "@/shared/config";

const footballHttpAdapter = new FetchHttpAdapter({
	baseUrl: "https://v3.football.api-sports.io",
	headers: {
		"x-apisports-key": CoreConfig.API_FOOTBALL_KEY,
	},
});

const footballClient = new ApiFootballClient(footballHttpAdapter);

const userRepository = new MongoUserRepository(footballAgentDb);

const passwordHasher = new BcryptPasswordHasher();
const idGenerator = new UuidIdGenerator();
const tokenAdapter = new JwtTokenAdapter();

export const withAuth = createWithAuth(tokenAdapter);

export const getAllCountriesUseCase = new GetAllCountriesUseCase(
	footballClient,
);

export const getAllLeaguesUseCase = new GetAllLeaguesUseCase(footballClient);

export const searchTeamsUseCase = new SearchTeamsUseCase(footballClient);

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
