import { Prisma, RequestStatus, Resolution } from '@prisma/client';
import { AppError } from '../lib/app-error.js';
import {
  createRequestNote,
  createReturnRequest,
  findActiveRequestById,
  findLiveRequest,
  findRequestPage,
  softDeleteReturnRequest,
  updateReturnRequest
} from '../models/request.model.js';

const DECIDED_STATUSES = new Set([
  RequestStatus.APPROVED,
  RequestStatus.REJECTED,
  RequestStatus.COMPLETED
]);

const ALLOWED_TRANSITIONS = {
  [RequestStatus.OPEN]: [RequestStatus.IN_REVIEW],
  [RequestStatus.IN_REVIEW]: [RequestStatus.APPROVED, RequestStatus.REJECTED],
  [RequestStatus.APPROVED]: [RequestStatus.COMPLETED],
  [RequestStatus.REJECTED]: [],
  [RequestStatus.COMPLETED]: []
};

function generateReference() {
  const date = new Date().toISOString().slice(0, 10).replaceAll('-', '');
  const suffix = crypto.randomUUID().slice(0, 6).toUpperCase();
  return `RET-${date}-${suffix}`;
}

function createListWhere({ search, status, reason }) {
  return {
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
}

async function getActiveRequest(id, include) {
  const request = await findActiveRequestById(id, include);

  if (!request) {
    throw new AppError(404, 'REQUEST_NOT_FOUND', 'Return request not found.');
  }

  return request;
}

async function assertNoLiveDuplicate(identity, excludeId) {
  const existing = await findLiveRequest(identity, excludeId);

  if (existing) {
    throw new AppError(
      409,
      'DUPLICATE_LIVE_REQUEST',
      'A live return request already exists for this customer, order, and item.',
      { existingReference: existing.reference }
    );
  }
}

export async function listRequests(query) {
  const { page, pageSize, sortBy, sortOrder } = query;
  const { items, total } = await findRequestPage({
    where: createListWhere(query),
    sortBy,
    sortOrder,
    page,
    pageSize
  });

  return {
    items,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize)
    }
  };
}

export async function createRequest(data, agentId) {
  await assertNoLiveDuplicate(data);

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await createReturnRequest({
        ...data,
        reference: generateReference(),
        createdById: agentId
      });
    } catch (error) {
      const isUniqueConstraintError = error instanceof Prisma.PrismaClientKnownRequestError
        && error.code === 'P2002';

      if (isUniqueConstraintError && attempt < 2) continue;
      throw error;
    }
  }
}

export function getRequest(id) {
  return getActiveRequest(id);
}

export async function updateRequest(id, data) {
  const current = await getActiveRequest(id, undefined);

  if (DECIDED_STATUSES.has(current.status)) {
    throw new AppError(
      409,
      'REQUEST_LOCKED',
      'Customer and item details cannot be changed after a decision has been made.'
    );
  }

  await assertNoLiveDuplicate({ ...current, ...data }, id);
  return updateReturnRequest(id, data);
}

export async function changeStatus(id, data) {
  const current = await getActiveRequest(id, undefined);

  if (!ALLOWED_TRANSITIONS[current.status].includes(data.status)) {
    throw new AppError(
      409,
      'INVALID_STATUS_TRANSITION',
      `${current.status} requests cannot move to ${data.status}.`
    );
  }

  const update = { status: data.status };
  if (data.status === RequestStatus.APPROVED) {
    update.resolution = data.resolution;
    update.refundAmount = data.resolution === Resolution.REFUND ? data.refundAmount : null;
  }

  return updateReturnRequest(id, update);
}

export async function addNote(id, body, agentId) {
  await getActiveRequest(id, undefined);
  return createRequestNote({ requestId: id, authorId: agentId, body });
}

export async function removeRequest(id) {
  const current = await getActiveRequest(id, undefined);
  const removableStatuses = [RequestStatus.OPEN, RequestStatus.REJECTED];

  if (!removableStatuses.includes(current.status)) {
    throw new AppError(
      409,
      'REQUEST_NOT_REMOVABLE',
      'Only Open or Rejected requests can be removed from the desk.'
    );
  }

  await softDeleteReturnRequest(id);
}
