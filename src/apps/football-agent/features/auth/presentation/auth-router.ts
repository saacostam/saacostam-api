import { type Request, type Response, Router } from "express";
import type {
	LoginUseCase,
	SignUpUseCase,
} from "@/apps/football-agent/features/auth/app";
import { loginUseCase, signUpUseCase } from "@/apps/football-agent/shared/di";
import { loginValidator, signUpValidator } from "./validators";

export async function handleSignUp(
	request: Request,
	response: Response,
	signUpUseCase: Pick<SignUpUseCase, "run">,
) {
	const payload = signUpValidator.parse(request.body);

	await signUpUseCase.run(payload);
	response.status(201).end();
}

export async function handleLogin(
	request: Request,
	response: Response,
	loginUseCase: Pick<LoginUseCase, "run">,
) {
	const payload = loginValidator.parse(request.body);
	const result = await loginUseCase.run(payload);

	response.status(200).json(result);
}

export const authRouter = Router();

authRouter.post("/signup", (request, response) =>
	handleSignUp(request, response, signUpUseCase),
);
authRouter.post("/login", (request, response) =>
	handleLogin(request, response, loginUseCase),
);
