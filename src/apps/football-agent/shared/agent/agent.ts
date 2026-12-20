import { ChatOpenRouter } from "@langchain/openrouter";
import { createAgent } from "langchain";
import { CoreConfig } from "@/shared/config";
import { footballTools } from "./tools";

const FOOTBALL_AGENT_MODEL = "deepseek/deepseek-v4.1-flash-1214";

const model = new ChatOpenRouter({
	apiKey: CoreConfig.OPENROUTER_API_KEY,
	model: FOOTBALL_AGENT_MODEL,
});

export const footballAgent = createAgent({
	model,
	tools: footballTools,
	systemPrompt:
		"You are a football assistant. Use the available tools to retrieve football data before answering questions about countries, leagues, or teams.",
});
