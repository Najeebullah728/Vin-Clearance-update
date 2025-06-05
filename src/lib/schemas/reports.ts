import { z } from 'zod';
import { vinSchema, nameSchema, emailSchema, idSchema, stringIdSchema, paginationSchema, sanitizeInput } from './common';

// Vehicle information schema
export const vehicleInfoSchema = z.object({
  vin: vinSchema,
  make: z.string()
    .min(1, 'Make is required')
    .max(50, 'Make must be less than 50 characters')
    .regex(/^[a-zA-Z0-9\s\-]+$/, 'Make contains invalid characters')
    .transform((make) => sanitizeInput(make.trim())),
  model: z.string()
    .min(1, 'Model is required')
    .max(50, 'Model must be less than 50 characters')
    .regex(/^[a-zA-Z0-9\s\-]+$/, 'Model contains invalid characters')
    .transform((model) => sanitizeInput(model.trim())),
  year: z.number()
    .int('Year must be an integer')
    .min(1900, 'Year must be 1900 or later')
    .max(new Date().getFullYear() + 2, 'Year cannot be more than 2 years in the future'),
  trim: z.string()
    .max(50, 'Trim must be less than 50 characters')
    .optional()
    .transform((trim) => trim ? sanitizeInput(trim.trim()) : undefined),
  engine: z.string()
    .max(100, 'Engine description must be less than 100 characters')
    .optional()
    .transform((engine) => engine ? sanitizeInput(engine.trim()) : undefined),
  transmission: z.string()
    .max(50, 'Transmission must be less than 50 characters')
    .optional()
    .transform((transmission) => transmission ? sanitizeInput(transmission.trim()) : undefined),
  bodyType: z.string()
    .max(50, 'Body type must be less than 50 characters')
    .optional()
    .transform((bodyType) => bodyType ? sanitizeInput(bodyType.trim()) : undefined),
  color: z.string()
    .max(30, 'Color must be less than 30 characters')
    .optional()
    .transform((color) => color ? sanitizeInput(color.trim()) : undefined),
});

// Report creation schema
export const createReportSchema = z.object({
  vin: vinSchema,
  make: z.string()
    .max(50, 'Make must be less than 50 characters')
    .optional()
    .transform((make) => make ? sanitizeInput(make.trim()) : undefined),
  model: z.string()
    .max(50, 'Model must be less than 50 characters')
    .optional()
    .transform((model) => model ? sanitizeInput(model.trim()) : undefined),
  year: z.number()
    .int('Year must be an integer')
    .min(1900, 'Year must be 1900 or later')
    .max(new Date().getFullYear() + 2, 'Year cannot be more than 2 years in the future')
    .optional(),
  reportTypeId: idSchema.optional(),
  reportTypeCode: z.string()
    .max(20, 'Report type code too long')
    .optional(),
  userId: idSchema.optional(),
  customerInfo: z.object({
    firstName: nameSchema.optional(),
    lastName: nameSchema.optional(),
    email: emailSchema.optional(),
    phone: z.string()
      .regex(/^[\+]?[1-9][\d]{0,15}$/, 'Please enter a valid phone number')
      .optional()
      .or(z.literal('')),
  }).optional(),
});

// Report update schema
export const updateReportSchema = z.object({
  id: idSchema,
  status: z.enum(['pending', 'processing', 'completed', 'delivered', 'failed', 'cancelled']).optional(),
  reportData: z.any().optional(), // JSON data
  notes: z.string()
    .max(1000, 'Notes must be less than 1000 characters')
    .optional()
    .transform((notes) => notes ? sanitizeInput(notes.trim()) : undefined),
});

// Report query schema
export const reportQuerySchema = z.object({
  vin: vinSchema.optional(),
  userId: stringIdSchema.optional(),
  status: z.enum(['pending', 'processing', 'completed', 'delivered', 'failed', 'cancelled']).optional(),
  reportTypeId: stringIdSchema.optional(),
  dateFrom: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
    .optional(),
  dateTo: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
    .optional(),
  search: z.string()
    .max(100, 'Search term too long')
    .optional()
    .transform((search) => search ? sanitizeInput(search.trim()) : undefined),
}).merge(paginationSchema);

// Bulk report creation schema
export const bulkReportSchema = z.object({
  reports: z.array(createReportSchema)
    .min(1, 'At least one report is required')
    .max(100, 'Cannot process more than 100 reports at once'),
  reportTypeId: idSchema,
  userId: idSchema.optional(),
});

// Report type schema
export const reportTypeSchema = z.object({
  name: z.string()
    .min(1, 'Report type name is required')
    .max(100, 'Name must be less than 100 characters')
    .transform((name) => sanitizeInput(name.trim())),
  code: z.string()
    .min(1, 'Report type code is required')
    .max(20, 'Code must be less than 20 characters')
    .regex(/^[A-Z0-9_]+$/, 'Code must contain only uppercase letters, numbers, and underscores'),
  description: z.string()
    .max(500, 'Description must be less than 500 characters')
    .optional()
    .transform((desc) => desc ? sanitizeInput(desc.trim()) : undefined),
  price: z.number()
    .positive('Price must be positive')
    .max(999.99, 'Price is too high')
    .multipleOf(0.01, 'Price must have at most 2 decimal places'),
  features: z.array(z.string().max(100, 'Feature description too long'))
    .optional(),
  isActive: z.boolean().default(true),
});

// VIN validation schema
export const vinValidationSchema = z.object({
  vin: vinSchema,
});

// Report sharing schema
export const shareReportSchema = z.object({
  reportId: idSchema,
  email: emailSchema,
  message: z.string()
    .max(500, 'Message must be less than 500 characters')
    .optional()
    .transform((message) => message ? sanitizeInput(message.trim()) : undefined),
  expiresAt: z.date().optional(),
});

// Report download schema
export const downloadReportSchema = z.object({
  reportId: idSchema,
  format: z.enum(['pdf', 'json', 'csv']).default('pdf'),
  includeImages: z.boolean().default(true),
});

// Report comparison schema
export const compareReportsSchema = z.object({
  reportIds: z.array(idSchema)
    .min(2, 'At least 2 reports are required for comparison')
    .max(5, 'Cannot compare more than 5 reports'),
});

// Report feedback schema
export const reportFeedbackSchema = z.object({
  reportId: idSchema,
  rating: z.number()
    .int('Rating must be an integer')
    .min(1, 'Rating must be at least 1')
    .max(5, 'Rating must be at most 5'),
  comment: z.string()
    .max(1000, 'Comment must be less than 1000 characters')
    .optional()
    .transform((comment) => comment ? sanitizeInput(comment.trim()) : undefined),
  category: z.enum(['accuracy', 'completeness', 'speed', 'usability', 'other']).optional(),
});

export type VehicleInfo = z.infer<typeof vehicleInfoSchema>;
export type CreateReportInput = z.infer<typeof createReportSchema>;
export type UpdateReportInput = z.infer<typeof updateReportSchema>;
export type ReportQueryInput = z.infer<typeof reportQuerySchema>;
export type BulkReportInput = z.infer<typeof bulkReportSchema>;
export type ReportTypeInput = z.infer<typeof reportTypeSchema>;
export type VinValidationInput = z.infer<typeof vinValidationSchema>;
export type ShareReportInput = z.infer<typeof shareReportSchema>;
export type DownloadReportInput = z.infer<typeof downloadReportSchema>;
export type CompareReportsInput = z.infer<typeof compareReportsSchema>;
export type ReportFeedbackInput = z.infer<typeof reportFeedbackSchema>;
