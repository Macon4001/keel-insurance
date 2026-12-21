import { z } from 'zod';

/** The answers the rating engine needs. The frontend sends the full set; we only rate on employees. */
export const ratingAnswersSchema = z.object({
  activity: z.string().min(1),
  businessName: z.string().min(1),
  employees: z.number().int().positive(),
  turnoverPence: z.number().int().nonnegative(),
  previousClaims: z.literal('none'),
  coverPublicLiability: z.literal(true),
  coverEquipment: z.literal(true),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export type RatingAnswers = z.infer<typeof ratingAnswersSchema>;

export const generateQuoteSchema = z.object({
  quoteId: z.string().min(8).max(100),
  answers: ratingAnswersSchema,
});

export const recalculateSchema = z.object({
  fromVersion: z.number().int().positive(),
  previousMonthlyPence: z.number().int().positive(),
  answers: ratingAnswersSchema,
});

export const paymentSchema = z.object({
  idempotencyKey: z.string().min(8).max(100),
  quoteId: z.string().min(8),
  quoteVersion: z.number().int().positive(),
  employees: z.number().int().positive(),
  amountPence: z.number().int().positive(),
  card: z.object({
    name: z.string().min(1),
    number: z.string().min(12),
    expiry: z.string().min(4),
    cvc: z.string().min(3),
  }),
});

export const policySchema = z.object({
  paymentId: z.string().min(4),
  quoteId: z.string().min(8),
  quoteVersion: z.number().int().positive(),
  employees: z.number().int().positive(),
  monthlyPence: z.number().int().positive(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
