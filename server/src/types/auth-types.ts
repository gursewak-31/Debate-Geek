
export interface SignupData {
    name: string;
    email: string;
    password: string;
}

export interface LoginData {
    email: string;
    password: string;
}

// This interface represents the all user data stored in DB
export interface StoredUser {
    id: string;
    name: string;
    email: string;
    password: string;
    created_at: Date;
}

// This interface represents the user data that is safe to expose to the client.
export interface User {
    id: string;
    name: string;
    email: string;
    created_at: Date;
}

export interface RefreshToken {
    id: string;
    user_id: string;
    token: string;
    created_at: Date;
    expire_at: Date;
    revoked_at: Date | null;
}

export interface InsertedId {
    id: string;
}
