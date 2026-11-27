import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { AppError } from '../lib/app-error.js';

export function requireAuth(req, _res, next) {
  const token = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.slice(7)
    : null;

  if (!token) {
    return next(new AppError(401, 'AUTH_REQUIRED', 'A Bearer token is required.'));
  }

  try {
    req.agent = jwt.verify(token, config.jwtSecret);
    return next();
  } catch {
    return next(new AppError(401, 'INVALID_TOKEN', 'Your session is invalid or has expired.'));
  }
}
