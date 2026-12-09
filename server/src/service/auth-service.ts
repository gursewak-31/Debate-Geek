import * as dbActions from "../database/auth-actions.js";
import type { LoginData, SignupData } from "../types/auth-types.js";
import bcrypt from "bcrypt";
import AppError from "../errors/app-error.js";
import { generateAccessToken, generateRefreshToken } from "../utils/auth-tokens.js";
import crypto from "crypto";

export async function signup(data: SignupData){
    const user = await dbActions.getUserByEmail(data.email); // check email exist or not
    if(user){
        throw new AppError("User with same email already exists !", 409);
    }

    const hashedPass = await bcrypt.hash(data.password, 12); // hash password before store it into database

    const newUserId = await dbActions.insertUser({...data, password: hashedPass});

    if(!newUserId){
        throw new AppError("Failed to create user !", 500);
    }

    const safeUser = await dbActions.getUserById(newUserId);
    if(!safeUser){
        throw new AppError("Failed to retrieve created user !", 500);
    }

    const accessToken = generateAccessToken(newUserId);
    const refreshToken = generateRefreshToken();

    const hashedRefreshToken = crypto.createHash("sha256").update(refreshToken).digest("hex");

    await dbActions.insertRefreshToken(newUserId, hashedRefreshToken);

    return { accessToken, refreshToken, user: safeUser };
}

export async function login(data: LoginData){
    const user = await dbActions.getUserByEmail(data.email);

    if(!user || !(await bcrypt.compare(data.password, user.password))){
        throw new AppError("Invalid email or password !", 401);
    }

    const safeUser = await dbActions.getUserById(user.id);
    if(!safeUser){
        throw new AppError("User not found !", 404);
    }

    const accessToken = generateAccessToken(user.id);
    const refreshToken = generateRefreshToken();

    const hashedRefreshToken = crypto.createHash("sha256").update(refreshToken).digest("hex");

    await dbActions.insertRefreshToken(user.id, hashedRefreshToken);

    return { accessToken, refreshToken, user: safeUser };
}

export async function getUser(userId: string){
    const user = await dbActions.getUserById(userId);

    if(!user){
        throw new AppError("User not found !", 404);
    }

    return user;
}

export async function refresh(refreshToken: string){
    // hash the refresh token before check in database
    const hashedRefreshToken = crypto.createHash("sha256").update(refreshToken).digest("hex");

    // check is refresh token valid not exipred
    const token = await dbActions.getRefreshToken(hashedRefreshToken);

    if(!token){
        throw new AppError("Refresh token is invalid or expired !", 401);
    }

    const newAccessToken = generateAccessToken(token.user_id);
    return newAccessToken; // issue new access token
}

export async function logout(refreshToken: string | undefined){
    if(!refreshToken) return; // no refresh token is available to revoke

    const hashedRefreshToken = crypto.createHash("sha256").update(refreshToken).digest("hex");
    await dbActions.revokeRefreshToken(hashedRefreshToken);
}
