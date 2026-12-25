import * as dbActions from "../database/app-actions.js";
import assistant from "../config/ai-modal.js";
import instructions from "../config/ai-instructions.js";
import type { MessageSender, MessageStatus } from "../types/app-types.js";

export async function addMessage(message: string, userId: string, sender: MessageSender, status: MessageStatus) {
    const newMessage = await dbActions.addMessage(message, userId, sender, status);

    if (!newMessage) {
        throw new Error("Failed to add new message to the database.");
    }

    return newMessage;
}

export async function updateMessageStatus(messagesId: string, status: MessageStatus){
    await dbActions.updateMessageStatus(messagesId, status);
}

export async function getResponseFromAI(message: string) {
    const response = await assistant.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: message,
        config: {
            systemInstruction: instructions
        }
    });

    if (!response || !response.text) {
        throw new Error("Failed to get a response from the AI model.");
    }

    return response.text;
}

export async function getConversation(userId: string){
    const conversation = await dbActions.getConversation(userId);

    return conversation;
}