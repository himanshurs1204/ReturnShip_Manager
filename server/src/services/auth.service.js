import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppError } from '../lib/app-error.js';
import { config } from '../config.js';
import { findAgentByEmail } from '../models/agent.model.js';

export async function login({ email, password }) {
  const agent = await findAgentByEmail(email);
  if (!agent || !(await bcrypt.compare(password, agent.passwordHash))) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.');
  }

  const token = jwt.sign({
    sub: agent.id,
    email: agent.email,
    name: agent.name
  }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn
  });

  return {
    token,
    agent: { id: agent.id, name: agent.name, email: agent.email }
  };
}
