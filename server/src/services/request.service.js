import { Prisma, RequestStatus, Resolution } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../lib/app-error.js';

const decidedStatuses = new Set([RequestStatus.APPROVED, RequestStatus.REJECTED, RequestStatus.COMPLETED]);
const permittedTransitions = {
  [RequestStatus.OPEN]: [RequestStatus.IN_REVIEW],
  [RequestStatus.IN_REVIEW]: [RequestStatus.APPROVED, RequestStatus.REJECTED],
  [RequestStatus.APPROVED]: [RequestStatus.COMPLETED],
  [RequestStatus.REJECTED]: [],
  [RequestStatus.COMPLETED]: []
};

const requestInclude = {
  createdBy: { select: { id: true, name: true, email: true } },
  notes: { include: { author: { select: { id: true, name: true, email: true } } }, orderBy: { createdAt: 'asc' } }
};

function newReference() {
  const date = new Date().toISOString().slice(0, 10).replaceAll('-', '');
  const suffix = crypto.randomUUID().slice(0, 6).toUpperCase();
  return `RET-${date}-${suffix}`;
}

async function assertNoLiveDuplicate({ customerEmail, orderReference, itemSku }, excludeId) {
  const existing = await prisma.returnRequest.findFirst({
    where: {
      customerEmail,
      orderReference,
      itemSku,
      status: { in: [RequestStatus.OPEN, RequestStatus.IN_REVIEW, RequestStatus.APPROVED] },
      ...(excludeId ? { id: { not: excludeId } } : {})
    },
    select: { id: true, reference: true }
  });
  if (existing) {
    throw new AppError(409, 'DUPLICATE_LIVE_REQUEST', 'A live return request already exists for this customer, order, and item.', {
      existingReference: existing.reference
    });
  }
}

async function getActiveRequest(id, include = requestInclude) {
  const request = await prisma.returnRequest.findFirst({ where: { id, deletedAt: null }, include });
  if (!request) throw new AppError(404, 'REQUEST_NOT_FOUND', 'Return request not found.');
  return request;
}

export async function listRequests(query) {
  const { search, status, reason, sortBy, sortOrder, page, pageSize } = query;
  const where = {
    deletedAt: null,
    ...(status ? { status } : {}),
    ...(reason ? { reason } : {}),
    ...(search ? {
      OR: [
        { customerName: { contains: search, mode: 'insensitive' } },
        { customerEmail: { contains: search, mode: 'insensitive' } },
        { orderReference: { contains: search, mode: 'insensitive' } },
        { reference: { contains: search, mode: 'insensitive' } }
      ]
    } : {})
  };

  const [items, total] = await prisma.$transaction([
    prisma.returnRequest.findMany({
      where,
      orderBy: { [sortBy]: sortOrder },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { createdBy: { select: { id: true, name: true, email: true } } }
    }),
    prisma.returnRequest.count({ where })
  ]);

  return { items, pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) } };
}

export async function createRequest(data, agentId) {
  await assertNoLiveDuplicate(data);
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await prisma.returnRequest.create({ data: { ...data, reference: newReference(), createdById: agentId }, include: requestInclude });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002' && attempt < 2) continue;
      throw error;
    }
  }
}

export function getRequest(id) {
  return getActiveRequest(id);
}

export async function updateRequest(id, data) {
  const current = await getActiveRequest(id, undefined);
  if (decidedStatuses.has(current.status)) {
    throw new AppError(409, 'REQUEST_LOCKED', 'Customer and item details cannot be changed after a decision has been made.');
  }
  const candidate = { ...current, ...data };
  await assertNoLiveDuplicate(candidate, id);
  return prisma.returnRequest.update({ where: { id }, data, include: requestInclude });
}

export async function changeStatus(id, data) {
  const current = await getActiveRequest(id, undefined);
  if (!permittedTransitions[current.status].includes(data.status)) {
    throw new AppError(409, 'INVALID_STATUS_TRANSITION', `${current.status} requests cannot move to ${data.status}.`);
  }
  const update = { status: data.status };
  if (data.status === RequestStatus.APPROVED) {
    update.resolution = data.resolution;
    update.refundAmount = data.resolution === Resolution.REFUND ? data.refundAmount : null;
  }
  return prisma.returnRequest.update({ where: { id }, data: update, include: requestInclude });
}

export async function addNote(id, body, agentId) {
  await getActiveRequest(id, undefined);
  return prisma.note.create({
    data: { returnRequestId: id, authorId: agentId, body },
    include: { author: { select: { id: true, name: true, email: true } } }
  });
}

export async function removeRequest(id) {
  const current = await getActiveRequest(id, undefined);
  if (![RequestStatus.OPEN, RequestStatus.REJECTED].includes(current.status)) {
    throw new AppError(409, 'REQUEST_NOT_REMOVABLE', 'Only Open or Rejected requests can be removed from the desk.');
  }
  await prisma.returnRequest.update({ where: { id }, data: { deletedAt: new Date() } });
}
