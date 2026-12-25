import pool from "../config/connection.js";
import type { Message, MessageSender, MessageStatus } from "../types/app-types.js";

export async function addMessage(message: string, userId: string, sender: MessageSender, status: MessageStatus){
    const result = await pool.query<Message>(
        "INSERT INTO messages (user_id, message, sender, status) VALUES ($1, $2, $3, $4) RETURNING id, message, sender, created_at, status",
        [userId, message, sender, status]
    );

    return result.rows[0]; // Return newly inserted message
}

export async function updateMessageStatus(messageId: string, status: MessageStatus) {
    await pool.query(
        "UPDATE messages SET status = $1 WHERE id = $2",
        [status, messageId]
    );
}

export async function getConversation(userId: string){
    const result = await pool.query<Message>(
        "SELECT id, message, sender, status, created_at FROM messages WHERE user_id = $1",
        [userId]
    );

    return result.rows;
}