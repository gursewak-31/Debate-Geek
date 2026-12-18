import pool from "./connection.js";
import type { Message } from "../types/app-types.js";

export async function addMessage(message: string, userId: string, sender: 'user' | 'modal') {
    const result = await pool.query<Message>(
        "INSERT INTO messages (user_id, message, sender) VALUES ($1, $2, $3) RETURNING id, message, sender, created_at",
        [userId, message, sender]
    );

    return result.rows[0]; // Return newly inserted message
}

export async function getConversation(userId: string){
    const result = await pool.query<Message>(
        "SELECT id, message, sender, created_at FROM messages WHERE user_id = $1",
        [userId]
    );

    return result.rows;
}