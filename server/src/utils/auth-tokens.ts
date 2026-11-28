import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import crypto from 'crypto';

export function generateAccessToken(userId: string | number): string {
    const payLoad = { userId: String(userId) };

    return jwt.sign(payLoad, env.jwtAccessSecret, { expiresIn: '5m' });
}

export function generateRefreshToken(): string {
    return crypto.randomBytes(64).toString('hex');
}
