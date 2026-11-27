import { RequestStatus, ReturnReason, Resolution } from '@prisma/client';
import { z } from 'zod';

const requiredText = (label, max = 255) => z.string().trim().min(1, `${label} is required.`).max(max);
const optionalText = (max = 255) => z.string().trim().min(1).max(max).optional();

const editableFields = {
  customerName: requiredText('Customer name'),
  customerEmail: z.string().trim().email('Enter a valid customer email.').transform((value) => value.toLowerCase()),
  customerPhone: requiredText('Customer phone', 50),
  orderReference: requiredText('Order reference', 100),
  itemName: requiredText('Item name'),
  itemSku: requiredText('Item SKU', 100),
  quantity: z.coerce.number().int().positive('Quantity must be greater than zero.'),
  reason: z.nativeEnum(ReturnReason)
};

export const createRequestSchema = z.object(editableFields);

export const updateRequestSchema = z.object({
  customerName: optionalText(),
  customerEmail: z.string().trim().email('Enter a valid customer email.').transform((value) => value.toLowerCase()).optional(),
  customerPhone: optionalText(50),
  orderReference: optionalText(100),
  itemName: optionalText(),
  itemSku: optionalText(100),
  quantity: z.coerce.number().int().positive('Quantity must be greater than zero.').optional(),
  reason: z.nativeEnum(ReturnReason).optional()
}).refine((value) => Object.keys(value).length > 0, 'Provide at least one field to update.');

export const changeStatusSchema = z.object({
  status: z.nativeEnum(RequestStatus),
  resolution: z.nativeEnum(Resolution).optional(),
  refundAmount: z.coerce.number().positive('Refund amount must be greater than zero.').optional()
}).superRefine((value, context) => {
  if (value.status === RequestStatus.APPROVED && !value.resolution) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['resolution'], message: 'Approval requires a resolution.' });
  }
  if (value.status !== RequestStatus.APPROVED && (value.resolution || value.refundAmount !== undefined)) {
    context.addIssue({ code: z.ZodIssueCode.custom, message: 'Resolution details are only allowed when approving a request.' });
  }
  if (value.resolution === Resolution.REFUND && value.refundAmount === undefined) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['refundAmount'], message: 'A refund amount is required for a refund.' });
  }
  if (value.resolution && value.resolution !== Resolution.REFUND && value.refundAmount !== undefined) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['refundAmount'], message: 'Only refunds can have a refund amount.' });
  }
});

export const createNoteSchema = z.object({
  body: requiredText('Note', 2000)
});

const sortFields = ['createdAt', 'updatedAt', 'reference', 'customerName', 'orderReference', 'status'];
export const listRequestsSchema = z.object({
  search: z.string().trim().max(100).optional(),
  status: z.nativeEnum(RequestStatus).optional(),
  reason: z.nativeEnum(ReturnReason).optional(),
  sortBy: z.enum(sortFields).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10)
});
