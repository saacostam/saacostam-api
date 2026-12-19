import { mongoClient } from "@/shared/mongo";

export const footballAgentDb = mongoClient.db("football-agent");
