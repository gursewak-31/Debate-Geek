import pg from "pg";
import env from "../config/env.js";

const connectionString = env.connectionString;

const pool = new pg.Pool({
    connectionString: connectionString
});

export default pool;