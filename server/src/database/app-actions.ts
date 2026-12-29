import pool from "../config/connection.js";
import type { Message, MessageSender, MessageStatus, Debate, InsertedId, DebateTopicStatus } from "../types/app-types.js";

export async function addDebate(topic: string | null, topic_status: string, userId: string){
    const result = await pool.query<Debate>(
        "INSERT INTO debates (topic, topic_status, user_id) VALUES ($1, $2, $3) RETURNING *",
        [topic, topic_status, userId]
    );

    return result.rows[0];
}

export async function addMessage(message: string, userId: string, debateId: string | undefined, sender: MessageSender, status: MessageStatus){
    const result = await pool.query<Message>(
        "INSERT INTO messages (user_id, debate_id, message, sender, status) VALUES ($1, $2, $3, $4, $5) RETURNING id, message, sender, created_at, status",
        [userId, debateId, message, sender, status]
    );

    return result.rows[0]; // Return newly inserted message
}

export async function updateDebateTopicStatus(topic: string | null, status: DebateTopicStatus, debateId: string){
    await pool.query(
        "UPDATE debates SET topic = $1, topic_status = $2 WHERE id = $3",
        [topic, status, debateId]
    );
}

export async function updateMessageStatus(messageId: string, status: MessageStatus) {
    await pool.query(
        "UPDATE messages SET status = $1 WHERE id = $2",
        [status, messageId]
    );
}

export async function getDebates(userId: string){
    const result = await pool.query<Debate>(
        "SELECT * FROM debates WHERE user_id = $1 ORDER BY id DESC",
        [userId]
    );

    return result.rows;
}

export async function getConversation(userId: string, debateId: string){
    const result = await pool.query<Message>(
        "SELECT id, message, sender, status, created_at FROM messages WHERE user_id = $1 AND debate_id = $2 ORDER BY created_at ASC, id ASC",
        [userId, debateId]
    );

    return result.rows;
}

export async function addUserMessageWithinLimit(message: string, userId: string, debateId: string, maxTurns: number): Promise<{ message: Message; debateLength: number } | null> {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // Lock the debate row so simultaneous messages reserve turns one at a time.
        const debateResult = await client.query<{ is_over: boolean }>(
            "SELECT is_over FROM debates WHERE id = $1 AND user_id = $2 FOR UPDATE",
            [debateId, userId]
        );
        const debate = debateResult.rows[0];

        // check if debate exist or not over yet
        if (!debate || debate.is_over) {
            await client.query("ROLLBACK");
            return null;
        }

        // Pending turns reserve a slot while Gemini is responding; failed turns release it.
        const countResult = await client.query<{ count: number }>(
            "SELECT COUNT(*)::int AS count FROM messages WHERE user_id = $1 AND debate_id = $2 AND sender = 'user' AND status IN ('pending', 'success')",
            [userId, debateId]
        );
        const debateLength = countResult.rows[0]?.count ?? 0;

        if (debateLength >= maxTurns) {
            await client.query("ROLLBACK");
            return null;
        }

        const messageResult = await client.query<Message>(
            "INSERT INTO messages (user_id, debate_id, message, sender, status) VALUES ($1, $2, $3, 'user', 'pending') RETURNING id, user_id, debate_id, message, sender, created_at, status",
            [userId, debateId, message]
        );

        await client.query("COMMIT");
        return { message: messageResult.rows[0]!, debateLength: debateLength + 1 };
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
}

export async function setDebateOver(userId: string, debateId: string){
    await pool.query(
        "UPDATE debates SET is_over = true WHERE user_id = $1 AND id = $2",
        [userId, debateId]
    );
}
