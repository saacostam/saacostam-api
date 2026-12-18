import { ChatOpenAI } from "@langchain/openai";
import { createAgent } from "langchain";
import { CoreConfig } from "@/shared/config";
import { footballTools } from "./tools";

const model = new ChatOpenAI({
	apiKey: CoreConfig.OPENAI_API_KEY,
	model: "gpt-4o-mini",
});

export const footballAgent = createAgent({
	model,
	tools: footballTools,
	systemPrompt:
		"You are a football assistant. Use the available tools to retrieve football data before answering questions about countries or leagues.",
});
