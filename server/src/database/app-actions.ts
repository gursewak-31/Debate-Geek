import pool from "./connection.js";

export async function addMessage(message: string, userId: string, sender: 'user' | 'modal') {
    const result = await pool.query(
        "INSERT INTO messages (user_id, message, sender) VALUES ($1, $2, $3) RETURNING *",
        [userId, message, sender]
    );

    return result.rows[0]; // Return newly inserted message
}

export async function getConversation(userId: string){
    const result = await pool.query(
        "SELECT id, message, sender, created_at  FROM messages WHERE user_id = $1",
        [userId]
    );

    return result.rows;
}