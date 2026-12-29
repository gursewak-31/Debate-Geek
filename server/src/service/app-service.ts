import * as dbActions from "../database/app-actions.js";
import assistant from "../config/ai-modal.js";
import instructions from "../config/ai-instructions.js";
import type { MessageSender, MessageStatus, assistantResponse, DebateTopicStatus } from "../types/app-types.js";

export async function addDebate(topic: string | null, topic_status: string, userId: string){
    const debateId = await dbActions.addDebate(topic, topic_status, userId);

    return debateId;
}

export async function addMessage(message: string, userId: string, debateId: string | undefined, sender: MessageSender, status: MessageStatus) {
    const newMessage = await dbActions.addMessage(message, userId, debateId, sender, status);

    if (!newMessage) {
        throw new Error("Failed to add new message to the database.");
    }

    return newMessage;
}

export async function updateDebateTopicStatus(topic: string | null, status: DebateTopicStatus, debateId: string){
    await dbActions.updateDebateTopicStatus(topic, status, debateId);
}

export async function updateMessageStatus(messagesId: string, status: MessageStatus){
    await dbActions.updateMessageStatus(messagesId, status);
}

export async function getResponseFromAI(message: string, userId: string, debateId: string) {
    // Fetch the conversation history for the given user and debate ID from the database
    const conversation = await dbActions.getConversation(userId, debateId);

    // validate and convert the conversation into the format expected by the AI model
    const contents = conversation
        .filter(({ status }) => status !== "failed")
        .map(({ message, sender }) => ({
            role: sender === "user" ? "user" as const : "model" as const,
            parts: [{ text: message }]
        }));

    // if there is no previous conversation, mean its new debate started
    // and we will only send the current message to the AI model
    const hasPreviousConversation = contents.length > 1;

    const response = await assistant.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: hasPreviousConversation ? contents : message,
        config: {
            systemInstruction: instructions
        }
    });

    if (!response || !response.text) {
        throw new Error("Failed to get a response from the AI model.");
    }

    const responseText = (response.text).replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();

    const parsedResponse = JSON.parse(responseText);

    return parsedResponse as assistantResponse;
}

export async function getDebates(userId: string){
    const debates = await dbActions.getDebates(userId);

    return debates;
}

export async function getConversation(userId: string, debateId: string){
    const conversation = await dbActions.getConversation(userId, debateId);

    return conversation;
}

export async function setDebateOver(userId: string, debateId: string){
    await dbActions.setDebateOver(userId, debateId);
}

export async function addUserMessageWithinLimit(message: string, userId: string, debateId: string, maxTurns: number){
    return dbActions.addUserMessageWithinLimit(message, userId, debateId, maxTurns);
}
