import { prisma } from '../lib/prisma.js';

export function findAgentByEmail(email) {
  return prisma.agent.findUnique({ where: { email } });
}
