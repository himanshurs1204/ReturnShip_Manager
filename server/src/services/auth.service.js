import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../lib/app-error.js';
import { config } from '../config.js';

export async function login({ email, password }) {
  const agent = await prisma.agent.findUnique({ where: { email } });
  if (!agent || !(await bcrypt.compare(password, agent.passwordHash))) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.');
  }

  const token = jwt.sign({ sub: agent.id, email: agent.email, name: agent.name }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn
  });

  return { token, agent: { id: agent.id, name: agent.name, email: agent.email } };
}
