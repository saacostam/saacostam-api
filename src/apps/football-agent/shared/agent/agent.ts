import { ChatOpenRouter } from "@langchain/openrouter";
import { createAgent } from "langchain";
import { CoreConfig } from "@/shared/config";
import { createFootballTools } from "./tools";

const FOOTBALL_AGENT_MODEL = "deepseek/deepseek-v4.1-flash-1214";

const model = new ChatOpenRouter({
	apiKey: CoreConfig.OPENROUTER_API_KEY,
	model: FOOTBALL_AGENT_MODEL,
});

const systemPrompt =
	"You are a football assistant. Use the available tools to retrieve football data before answering questions about countries, leagues, or teams.";

export function createFootballAgent(userId: string) {
	return createAgent({
		model,
		tools: createFootballTools(userId),
		systemPrompt,
	});
}
