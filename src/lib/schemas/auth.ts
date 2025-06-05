import { z } from 'zod';
import { emailSchema, nameSchema, sanitizeInput } from './common';

// Password validation schema
export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must be less than 128 characters')
  .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, 
    'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character');

// Login schema
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional().default(false),
});

// Registration schema
export const registerSchema = z.object({
  firstName: nameSchema,
  lastName: nameSchema,
  email: emailSchema,
  password: passwordSchema,
  confirmPassword: z.string(),
  acceptTerms: z.boolean().refine((val) => val === true, {
    message: 'You must accept the terms and conditions',
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

// Password reset request schema
export const passwordResetRequestSchema = z.object({
  email: emailSchema,
});

// Password reset schema
export const passwordResetSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  password: passwordSchema,
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

// Change password schema
export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: passwordSchema,
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

// Admin login schema
export const adminLoginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
});

// Profile update schema
export const profileUpdateSchema = z.object({
  firstName: nameSchema.optional(),
  lastName: nameSchema.optional(),
  email: emailSchema.optional(),
  phone: z.string()
    .regex(/^[\+]?[1-9][\d]{0,15}$/, 'Please enter a valid phone number')
    .optional()
    .or(z.literal('')),
}).transform((data) => ({
  ...data,
  firstName: data.firstName ? sanitizeInput(data.firstName) : undefined,
  lastName: data.lastName ? sanitizeInput(data.lastName) : undefined,
}));

// Two-factor authentication schemas
export const twoFactorSetupSchema = z.object({
  secret: z.string().min(1, 'Secret is required'),
  token: z.string().length(6, 'Token must be 6 digits').regex(/^\d{6}$/, 'Token must contain only numbers'),
});

export const twoFactorVerifySchema = z.object({
  token: z.string().length(6, 'Token must be 6 digits').regex(/^\d{6}$/, 'Token must contain only numbers'),
});

// Session validation schema
export const sessionSchema = z.object({
  userId: z.number().int().positive(),
  email: emailSchema,
  role: z.enum(['user', 'admin', 'super_admin']).default('user'),
  isActive: z.boolean().default(true),
  lastActivity: z.date(),
  expiresAt: z.date(),
});

// JWT payload schema
export const jwtPayloadSchema = z.object({
  userId: z.number().int().positive(),
  email: emailSchema,
  role: z.enum(['user', 'admin', 'super_admin']).default('user'),
  iat: z.number().int(),
  exp: z.number().int(),
});

// API key schema
export const apiKeySchema = z.object({
  name: z.string().min(1, 'API key name is required').max(100, 'Name too long'),
  permissions: z.array(z.enum(['read', 'write', 'admin'])).min(1, 'At least one permission required'),
  expiresAt: z.date().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type PasswordResetRequestInput = z.infer<typeof passwordResetRequestSchema>;
export type PasswordResetInput = z.infer<typeof passwordResetSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type AdminLoginInput = z.infer<typeof adminLoginSchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
export type TwoFactorSetupInput = z.infer<typeof twoFactorSetupSchema>;
export type TwoFactorVerifyInput = z.infer<typeof twoFactorVerifySchema>;
export type SessionData = z.infer<typeof sessionSchema>;
export type JwtPayload = z.infer<typeof jwtPayloadSchema>;
export type ApiKeyInput = z.infer<typeof apiKeySchema>;
