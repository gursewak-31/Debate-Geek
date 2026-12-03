import { GoogleGenAI } from "@google/genai";
import env from "./env.js";

const assistant = new GoogleGenAI({
    apiKey: env.geminiApiKey
});

export default assistant;