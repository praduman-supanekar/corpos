import jwt from 'jsonwebtoken';

const secret = () => process.env.JWT_SECRET || 'dev-secret-change-me';

export const signToken = (payload, expiresIn = process.env.JWT_EXPIRES_IN || '7d') =>
  jwt.sign(payload, secret(), { expiresIn });

export const verifyToken = (token) => jwt.verify(token, secret());

export const signResetToken = (userId) =>
  jwt.sign({ userId, type: 'reset' }, secret(), { expiresIn: '1h' });
