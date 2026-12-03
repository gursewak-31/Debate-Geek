import type { SignupData } from "../types/auth-types.js";
import pool from "./connection.js";

export async function insertUser(data: SignupData): Promise<string>{
    const result = await pool.query(
        "INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id",
        [data.name, data.email, data.password]
    );

    return result.rows[0].id;
}

export async function getUserByEmail(email: string){
    const result = await pool.query(
        "SELECT * FROM users WHERE email = $1",
        [email]
    );

    return result.rows[0];
}

export async function getUserById(userId: string){
    const result = await pool.query(
        "SELECT id, name, email, created_at FROM users WHERE id = $1",
        [userId]
    );

    return result.rows[0];
}

export async function insertRefreshToken(userId: string, token: string){
    const result = await pool.query(
        "INSERT INTO refresh_tokens (user_id, token, created_at, expire_at) VALUES ($1, $2, NOW(), NOW() + INTERVAL '1 day') RETURNING id",
        [userId, token]
    );

    return result.rows[0].id;
}

export async function getRefreshToken(token: string){
    const result = await pool.query(
        "SELECT * FROM refresh_tokens WHERE token = $1 AND expire_at > NOW() AND revoked_at IS NULL",
        [token]
    );

    return result.rows[0];
}

export async function revokeRefreshToken(token: string){
    await pool.query(
        "UPDATE refresh_tokens SET revoked_at = NOW() WHERE token = $1 AND revoked_at IS NULL",
        [token]
    );
}
