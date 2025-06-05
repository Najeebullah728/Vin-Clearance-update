// Global type definitions for Vin Clearance application

export interface User {
  id: number;
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  country?: string;
  isAdmin: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface VehicleReport {
  id: number;
  vin: string;
  userId: number;
  reportTypeId: number;
  status: 'pending' | 'processing' | 'completed' | 'delivered' | 'failed';
  reportData?: any;
  createdAt: Date;
  updatedAt: Date;
  user?: User;
  reportType?: ReportType;
}

export interface ReportType {
  id: number;
  name: string;
  code: string;
  description?: string;
  price: number;
  currency: string;
  country?: string;
  features?: string;
  isActive: boolean;
}

export interface Payment {
  id: number;
  userId: number;
  reportId: number;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  paymentMethod: string;
  transactionId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ComponentProps {
  className?: string;
  children?: React.ReactNode;
}

export interface FormFieldProps extends ComponentProps {
  label?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
}

// Theme and UI types (light theme only)
export type ThemeMode = 'light';
export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ThemeContextType {
  mode: ThemeMode;
}

// Admin types
export interface AdminStats {
  totalUsers: number;
  totalReports: number;
  totalPayments: number;
  revenueStats: {
    total: number;
    today: number;
    thisWeek: number;
    thisMonth: number;
  };
  reportStats: {
    total: number;
    pending: number;
    completed: number;
    failed: number;
  };
}

export interface AdminLog {
  id: number;
  userId: number;
  action: string;
  entity: string;
  entityId: string;
  details?: any;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
}

export interface Notification {
  id: number;
  userId: number;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  isRead: boolean;
  createdAt: Date;
}

// Payment types
export interface PaymentRequest {
  amount: number;
  currency: string;
  cardNumber: string;
  expirationDate: string;
  cardCode: string;
  billingAddress: {
    firstName: string;
    lastName: string;
    address: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
}

export interface PaymentResponse {
  success: boolean;
  transactionId?: string;
  message: string;
  error?: string;
}

// Validation types
export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  details?: ValidationError[];
}
