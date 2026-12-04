import * as dbActions from "../database/app-actions.js";
import assistant from "../config/ai-modal.js";

export async function addMessage(message: string, userId: string, sender: 'user' | 'modal') {
    const newMessage = await dbActions.addMessage(message, userId, sender);

    if (!newMessage) {
        throw new Error("Failed to add new message to the database.");
    }

    return newMessage;
}

export async function getResponseFromAI(message: string) {
    const response = await assistant.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: message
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