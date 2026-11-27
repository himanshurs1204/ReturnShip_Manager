import { prisma } from '../lib/prisma.js';

const agentSelect = {
  id: true,
  name: true,
  email: true
};

export const requestDetailInclude = {
  createdBy: { select: agentSelect },
  notes: {
    include: { author: { select: agentSelect } },
    orderBy: { createdAt: 'asc' }
  }
};

export function findActiveRequestById(id, include = requestDetailInclude) {
  return prisma.returnRequest.findFirst({
    where: { id, deletedAt: null },
    include
  });
}

export function findLiveRequest(identity, excludeId) {
  const { customerEmail, orderReference, itemSku } = identity;

  return prisma.returnRequest.findFirst({
    where: {
      customerEmail,
      orderReference,
      itemSku,
      status: { in: ['OPEN', 'IN_REVIEW', 'APPROVED'] },
      ...(excludeId ? { id: { not: excludeId } } : {})
    },
    select: { id: true, reference: true }
  });
}

export async function findRequestPage({ where, sortBy, sortOrder, page, pageSize }) {
  const [items, total] = await prisma.$transaction([
    prisma.returnRequest.findMany({
      where,
      orderBy: { [sortBy]: sortOrder },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { createdBy: { select: agentSelect } }
    }),
    prisma.returnRequest.count({ where })
  ]);

  return { items, total };
}

export function createReturnRequest(data) {
  return prisma.returnRequest.create({ data, include: requestDetailInclude });
}

export function updateReturnRequest(id, data) {
  return prisma.returnRequest.update({
    where: { id },
    data,
    include: requestDetailInclude
  });
}

export function createRequestNote({ requestId, authorId, body }) {
  return prisma.note.create({
    data: { returnRequestId: requestId, authorId, body },
    include: { author: { select: agentSelect } }
  });
}

export function softDeleteReturnRequest(id) {
  return prisma.returnRequest.update({
    where: { id },
    data: { deletedAt: new Date() }
  });
}
