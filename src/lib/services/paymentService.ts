import prisma from '../prisma';
import { Payment, Prisma } from '@prisma/client';

export type PaymentStatus = 'pending' | 'completed' | 'complete' | 'failed' | 'refunded';

/**
 * Service for handling payment-related database operations
 */
export const paymentService = {
  /**
   * Find all payments
   */
  findAll: async () => {
    return prisma.payment.findMany({
      orderBy: { createdAt: 'asc' }
    });
  },

  /**
   * Find a payment by ID
   */
  findById: async (id: number) => {
    return prisma.payment.findUnique({
      where: { id },
    });
  },

  /**
   * Find payments by user ID
   */
  findByUserId: async (userId: number) => {
    return prisma.payment.findMany({
      where: { userId },
    });
  },

  /**
   * Find payments by report ID
   */
  findByReportId: async (reportId: number) => {
    return prisma.payment.findMany({
      where: { reportId },
    });
  },

  /**
   * Find payments by status
   */
  findByStatus: async (status: PaymentStatus) => {
    return prisma.payment.findMany({
      where: { status },
    });
  },

  /**
   * Find payments by transaction ID
   */
  findByTransactionId: async (transactionId: string) => {
    return prisma.payment.findMany({
      where: { transactionId },
    });
  },

  /**
   * Create a new payment
   */
  create: async (data: Prisma.PaymentCreateInput) => {
    return prisma.payment.create({
      data,
    });
  },

  /**
   * Update a payment
   */
  update: async (id: number, data: Prisma.PaymentUpdateInput) => {
    return prisma.payment.update({
      where: { id },
      data,
    });
  },

  /**
   * Update a payment status
   */
  updateStatus: async (id: number, status: PaymentStatus, reason?: string) => {
    const data: Prisma.PaymentUpdateInput = { status };

    if (status === 'refunded' && reason) {
      data.refundReason = reason;
    }

    return prisma.payment.update({
      where: { id },
      data,
    });
  },

  /**
   * Delete a payment
   */
  delete: async (id: number) => {
    return prisma.payment.delete({
      where: { id },
    });
  },

  /**
   * Get detailed payment information with user and report details
   */
  getDetailedPayment: async (id: number) => {
    return prisma.payment.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        report: {
          include: {
            reportType: true,
          },
        },
      },
    });
  },
};

export default paymentService;
