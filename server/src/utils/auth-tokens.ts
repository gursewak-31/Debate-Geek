import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import crypto from 'crypto';

export function generateAccessToken(userId: string): string {
    const payLoad = { userId };

    return jwt.sign(payLoad, env.jwtAccessSecret, { expiresIn: '5m' });
}

export function generateRefreshToken(userId: string): string {
    return crypto.randomBytes(64).toString('hex');
}
