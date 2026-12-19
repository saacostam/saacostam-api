import {
	LoginUseCase,
	SignUpUseCase,
} from "@/apps/football-agent/features/auth/app";
import { createWithAuth } from "@/apps/football-agent/features/auth/presentation/with-auth";
import { GetAllCountriesUseCase } from "@/apps/football-agent/features/country/app";
import { GetAllLeaguesUseCase } from "@/apps/football-agent/features/league/app";
import { GetAllTeamsUseCase } from "@/apps/football-agent/features/team/app";
import { MongoUserRepository } from "@/apps/football-agent/features/user/infra";
import {
	BcryptPasswordHasher,
	JwtTokenAdapter,
	UuidIdGenerator,
} from "@/apps/football-agent/shared/adapters/infra";
import { MockFootballClient } from "@/apps/football-agent/shared/clients/infra";
import { footballAgentDb } from "@/apps/football-agent/shared/mongo";

const mockFootballClient = new MockFootballClient();

const userRepository = new MongoUserRepository(footballAgentDb);

const passwordHasher = new BcryptPasswordHasher();
const idGenerator = new UuidIdGenerator();
const tokenAdapter = new JwtTokenAdapter();

export const withAuth = createWithAuth(tokenAdapter);

export const getAllCountriesUseCase = new GetAllCountriesUseCase(
	mockFootballClient,
);

export const getAllLeaguesUseCase = new GetAllLeaguesUseCase(
	mockFootballClient,
);

export const getAllTeamsUseCase = new GetAllTeamsUseCase(mockFootballClient);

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
