import { z } from 'zod';
import {
  emailSchema,
  nameSchema,
  idSchema,
  stringIdSchema,
  paginationSchema,
  sanitizeInput
} from './common';

// Admin user management schema
export const adminUserQuerySchema = z.object({
  search: z.string()
    .max(100, 'Search term too long')
    .optional()
    .transform((search) => search ? sanitizeInput(search.trim()) : undefined),
  status: z.enum(['active', 'inactive', 'suspended']).optional(),
  role: z.enum(['user', 'admin', 'super_admin']).optional(),
  dateFrom: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
    .optional(),
  dateTo: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
    .optional(),
  hasReports: z.enum(['true', 'false']).optional(),
  hasPayments: z.enum(['true', 'false']).optional(),
}).merge(paginationSchema);

// Admin user update schema
export const adminUserUpdateSchema = z.object({
  id: idSchema,
  firstName: nameSchema.optional(),
  lastName: nameSchema.optional(),
  email: emailSchema.optional(),
  role: z.enum(['user', 'admin', 'super_admin']).optional(),
  status: z.enum(['active', 'inactive', 'suspended']).optional(),
  notes: z.string()
    .max(1000, 'Notes must be less than 1000 characters')
    .optional()
    .transform((notes) => notes ? sanitizeInput(notes.trim()) : undefined),
});

// Bulk user actions schema
export const bulkUserActionSchema = z.object({
  userIds: z.array(idSchema).min(1, 'At least one user ID is required').max(100, 'Cannot process more than 100 users'),
  action: z.enum(['activate', 'deactivate', 'suspend', 'delete', 'export']),
  reason: z.string()
    .max(500, 'Reason must be less than 500 characters')
    .optional()
    .transform((reason) => reason ? sanitizeInput(reason.trim()) : undefined),
});

// Admin report management schema
export const adminReportQuerySchema = z.object({
  search: z.string()
    .max(100, 'Search term too long')
    .optional()
    .transform((search) => search ? sanitizeInput(search.trim()) : undefined),
  status: z.enum(['pending', 'processing', 'completed', 'failed', 'cancelled']).optional(),
  reportType: z.string()
    .max(50, 'Report type too long')
    .optional(),
  userId: stringIdSchema.optional(),
  vin: z.string()
    .regex(/^[A-HJ-NPR-Z0-9]{17}$/, 'Invalid VIN format')
    .optional(),
  dateFrom: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
    .optional(),
  dateTo: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
    .optional(),
  hasPayment: z.enum(['true', 'false']).optional(),
}).merge(paginationSchema);

// Admin report update schema
export const adminReportUpdateSchema = z.object({
  id: idSchema,
  status: z.enum(['pending', 'processing', 'completed', 'failed', 'cancelled']).optional(),
  reportData: z.any().optional(), // JSON data
  notes: z.string()
    .max(1000, 'Notes must be less than 1000 characters')
    .optional()
    .transform((notes) => notes ? sanitizeInput(notes.trim()) : undefined),
  adminNotes: z.string()
    .max(1000, 'Admin notes must be less than 1000 characters')
    .optional()
    .transform((notes) => notes ? sanitizeInput(notes.trim()) : undefined),
});

// Bulk report actions schema
export const bulkReportActionSchema = z.object({
  reportIds: z.array(idSchema).min(1, 'At least one report ID is required').max(100, 'Cannot process more than 100 reports'),
  action: z.enum(['mark_pending', 'mark_processing', 'mark_completed', 'mark_failed', 'cancel', 'delete', 'export']),
  reason: z.string()
    .max(500, 'Reason must be less than 500 characters')
    .optional()
    .transform((reason) => reason ? sanitizeInput(reason.trim()) : undefined),
});

// Admin statistics schema
export const adminStatsQuerySchema = z.object({
  dateFrom: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
    .optional(),
  dateTo: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
    .optional(),
  groupBy: z.enum(['hour', 'day', 'week', 'month', 'year']).default('day'),
  metrics: z.array(z.enum([
    'users',
    'reports',
    'payments',
    'revenue',
    'conversion_rate',
    'avg_report_time',
    'success_rate'
  ])).optional(),
});

// Admin notification schema
export const adminNotificationSchema = z.object({
  title: z.string()
    .min(1, 'Title is required')
    .max(100, 'Title must be less than 100 characters')
    .transform((title) => sanitizeInput(title.trim())),
  message: z.string()
    .min(1, 'Message is required')
    .max(1000, 'Message must be less than 1000 characters')
    .transform((message) => sanitizeInput(message.trim())),
  type: z.enum(['info', 'warning', 'error', 'success']).default('info'),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  targetUsers: z.array(idSchema).optional(), // If empty, send to all admins
  scheduledAt: z.date().optional(),
  expiresAt: z.date().optional(),
  actionUrl: z.string().url().optional(),
  actionText: z.string().max(50).optional(),
});

// Admin audit log schema
export const adminAuditLogSchema = z.object({
  action: z.string()
    .min(1, 'Action is required')
    .max(100, 'Action description too long')
    .transform((action) => sanitizeInput(action.trim())),
  resource: z.string()
    .min(1, 'Resource is required')
    .max(50, 'Resource name too long'),
  resourceId: z.string()
    .max(50, 'Resource ID too long')
    .optional(),
  details: z.record(z.any()).optional(),
  ipAddress: z.string().ip().optional(),
  userAgent: z.string().max(500).optional(),
});

// Admin settings schema
export const adminSettingsSchema = z.object({
  siteName: z.string()
    .min(1, 'Site name is required')
    .max(100, 'Site name too long')
    .transform((name) => sanitizeInput(name.trim())),
  siteDescription: z.string()
    .max(500, 'Description too long')
    .optional()
    .transform((desc) => desc ? sanitizeInput(desc.trim()) : undefined),
  maintenanceMode: z.boolean().default(false),
  maintenanceMessage: z.string()
    .max(1000, 'Maintenance message too long')
    .optional()
    .transform((msg) => msg ? sanitizeInput(msg.trim()) : undefined),
  allowRegistration: z.boolean().default(true),
  requireEmailVerification: z.boolean().default(true),
  maxReportsPerUser: z.number().int().min(1).max(1000).default(100),
  reportRetentionDays: z.number().int().min(30).max(3650).default(365),
  emailSettings: z.object({
    smtpHost: z.string().max(255).optional(),
    smtpPort: z.number().int().min(1).max(65535).optional(),
    smtpUser: z.string().max(255).optional(),
    smtpPassword: z.string().max(255).optional(),
    fromEmail: emailSchema.optional(),
    fromName: z.string().max(100).optional(),
  }).optional(),
  paymentSettings: z.object({
    enableStripe: z.boolean().default(true),
    enablePayPal: z.boolean().default(false),
    enableAuthorizeNet: z.boolean().default(false),
    testMode: z.boolean().default(true),
    currency: z.string().length(3).default('USD'),
    taxRate: z.number().min(0).max(1).default(0),
  }).optional(),
});

// Admin role permissions schema
export const adminRoleSchema = z.object({
  name: z.string()
    .min(1, 'Role name is required')
    .max(50, 'Role name too long')
    .transform((name) => sanitizeInput(name.trim())),
  description: z.string()
    .max(255, 'Description too long')
    .optional()
    .transform((desc) => desc ? sanitizeInput(desc.trim()) : undefined),
  permissions: z.array(z.enum([
    'users.read',
    'users.write',
    'users.delete',
    'reports.read',
    'reports.write',
    'reports.delete',
    'payments.read',
    'payments.write',
    'payments.refund',
    'settings.read',
    'settings.write',
    'analytics.read',
    'audit.read',
    'notifications.read',
    'notifications.write',
    'admin.manage'
  ])).min(1, 'At least one permission is required'),
  isActive: z.boolean().default(true),
});

export type AdminUserQueryInput = z.infer<typeof adminUserQuerySchema>;
export type AdminUserUpdateInput = z.infer<typeof adminUserUpdateSchema>;
export type BulkUserActionInput = z.infer<typeof bulkUserActionSchema>;
export type AdminReportQueryInput = z.infer<typeof adminReportQuerySchema>;
export type AdminReportUpdateInput = z.infer<typeof adminReportUpdateSchema>;
export type BulkReportActionInput = z.infer<typeof bulkReportActionSchema>;
export type AdminStatsQueryInput = z.infer<typeof adminStatsQuerySchema>;
export type AdminNotificationInput = z.infer<typeof adminNotificationSchema>;
export type AdminAuditLogInput = z.infer<typeof adminAuditLogSchema>;
export type AdminSettingsInput = z.infer<typeof adminSettingsSchema>;
export type AdminRoleInput = z.infer<typeof adminRoleSchema>;
