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