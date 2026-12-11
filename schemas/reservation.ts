import { z } from "@gorth-com/structure/cores/zod";

export const reservationListQuery = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).max(10000).default(0),
});
export const reservationId = z.uuid();

export const reservationListResponse = z.object({
  data: z.array(z.object({
    id: reservationId,
    confirmationCode: z.string(),
    status: z.string(),
    propertyName: z.string(),
    createdAt: z.iso.datetime(),
  })),
  nextOffset: z.number().int().nonnegative().nullable(),
});
