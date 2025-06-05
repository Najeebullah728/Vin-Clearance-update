import prisma from '@/lib/prisma';
import { Prisma } from '@prisma/client';

export interface VinTrxCreateData {
  session_id?: string;
  payment_intent_id?: string;
  name?: string;
  email?: string;
  user_id?: number;
  phone?: string;
  vin?: string;
  country?: string;
  pack?: string;
  quantity?: number;
  amount?: number;
  currency?: string;
  payer?: string;
  date?: Date;
  status?: string;
  report_status?: string;
  payment_status?: string;
  payment_verified?: boolean;
}

export interface VinTrxUpdateData extends Partial<VinTrxCreateData> {
  // This interface extends VinTrxCreateData with all fields optional
}

export interface VinTrxQueryOptions {
  page?: number;
  limit?: number;
  email?: string;
  vin?: string;
  user_id?: number;
  status?: string;
  report_status?: string;
  payer?: string;
  country?: string;
  pack?: string;
  date_from?: Date;
  date_to?: Date;
  search?: string;
  sort_by?: 'id' | 'name' | 'email' | 'vin' | 'amount' | 'date' | 'status';
  sort_order?: 'asc' | 'desc';
}

export interface VinTrxQueryResult {
  data: any[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalCount: number;
    limit: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

/**
 * Service for handling VIN transaction operations
 */
export const vinTrxService = {
  /**
   * Find all vin_trx records with optional filtering and pagination
   */
  findAll: async (options: VinTrxQueryOptions = {}): Promise<VinTrxQueryResult> => {
    const {
      page = 1,
      limit = 10,
      email,
      vin,
      user_id,
      status,
      report_status,
      payer,
      country,
      pack,
      date_from,
      date_to,
      search,
      sort_by = 'id',
      sort_order = 'asc'
    } = options;

    // Build where clause
    const where: Prisma.VinTrxWhereInput = {};

    if (email) {
      where.email = { contains: email };
    }

    if (vin) {
      where.vin = { contains: vin };
    }

    if (user_id) {
      where.user_id = user_id;
    }

    if (status) {
      where.status = { contains: status };
    }

    if (report_status) {
      where.report_status = { contains: report_status };
    }

    if (payer) {
      where.payer = { contains: payer };
    }

    if (country) {
      where.country = { contains: country };
    }

    if (pack) {
      where.pack = { contains: pack };
    }

    // Date range filtering
    if (date_from || date_to) {
      where.date = {};
      if (date_from) {
        where.date.gte = date_from;
      }
      if (date_to) {
        where.date.lte = date_to;
      }
    }

    // Global search across multiple fields
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
        { vin: { contains: search } },
        { phone: { contains: search } },
        { country: { contains: search } },
        { pack: { contains: search } },
        { payer: { contains: search } },
        { status: { contains: search } },
        { report_status: { contains: search } },
      ];
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Build order by clause
    const orderBy: Prisma.VinTrxOrderByWithRelationInput = {};
    orderBy[sort_by] = sort_order;

    // Get total count for pagination
    const totalCount = await prisma.vinTrx.count({ where });

    // Get paginated results
    const data = await prisma.vinTrx.findMany({
      where,
      orderBy,
      skip,
      take: limit,
    });

    // Calculate pagination metadata
    const totalPages = Math.ceil(totalCount / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    return {
      data,
      pagination: {
        currentPage: page,
        totalPages,
        totalCount,
        limit,
        hasNextPage,
        hasPrevPage,
      },
    };
  },

  /**
   * Find a vin_trx record by ID
   */
  findById: async (id: number) => {
    return prisma.vinTrx.findUnique({
      where: { id },
    });
  },

  /**
   * Find vin_trx records by VIN
   */
  findByVin: async (vin: string) => {
    return prisma.vinTrx.findMany({
      where: { vin },
      orderBy: { date: 'asc' },
    });
  },

  /**
   * Find vin_trx records by email
   */
  findByEmail: async (email: string) => {
    return prisma.vinTrx.findMany({
      where: { email },
      orderBy: { date: 'desc' },
    });
  },

  /**
   * Find vin_trx records by user ID
   */
  findByUserId: async (userId: number) => {
    return prisma.vinTrx.findMany({
      where: { user_id: userId },
      orderBy: { date: 'desc' },
    });
  },

  /**
   * Find a vin_trx record by session ID
   */
  findBySessionId: async (sessionId: string) => {
    return prisma.vinTrx.findUnique({
      where: { session_id: sessionId },
    });
  },

  /**
   * Find vin_trx records by payment intent ID
   */
  findByPaymentIntentId: async (paymentIntentId: string) => {
    return prisma.vinTrx.findMany({
      where: { payment_intent_id: paymentIntentId },
      orderBy: { created_at: 'asc' },
    });
  },

  /**
   * Create a new vin_trx record
   */
  create: async (data: VinTrxCreateData) => {
    return prisma.vinTrx.create({
      data,
    });
  },

  /**
   * Update a vin_trx record by ID
   */
  update: async (id: number, data: VinTrxUpdateData) => {
    return prisma.vinTrx.update({
      where: { id },
      data,
    });
  },

  /**
   * Delete a vin_trx record by ID
   */
  delete: async (id: number) => {
    return prisma.vinTrx.delete({
      where: { id },
    });
  },

  /**
   * Get statistics for vin_trx records
   */
  getStats: async () => {
    const [
      totalRecords,
      totalAmount,
      completedRecords,
      pendingRecords,
      recentRecords
    ] = await Promise.all([
      prisma.vinTrx.count(),
      prisma.vinTrx.aggregate({
        _sum: { amount: true },
      }),
      prisma.vinTrx.count({
        where: { status: 'Complete' },
      }),
      prisma.vinTrx.count({
        where: { status: 'Pending' },
      }),
      prisma.vinTrx.findMany({
        take: 5,
        orderBy: { date: 'desc' },
      }),
    ]);

    return {
      totalRecords,
      totalAmount: totalAmount._sum.amount || 0,
      completedRecords,
      pendingRecords,
      recentRecords,
    };
  },

  /**
   * Get revenue statistics by date range
   */
  getRevenueStats: async (dateFrom?: Date, dateTo?: Date) => {
    const where: Prisma.VinTrxWhereInput = {
      status: 'Complete',
    };

    if (dateFrom || dateTo) {
      where.date = {};
      if (dateFrom) {
        where.date.gte = dateFrom;
      }
      if (dateTo) {
        where.date.lte = dateTo;
      }
    }

    const [totalRevenue, transactionCount] = await Promise.all([
      prisma.vinTrx.aggregate({
        where,
        _sum: { amount: true },
      }),
      prisma.vinTrx.count({ where }),
    ]);

    return {
      totalRevenue: totalRevenue._sum.amount || 0,
      transactionCount,
      averageTransaction: transactionCount > 0
        ? (totalRevenue._sum.amount || 0) / transactionCount
        : 0,
    };
  },

  /**
   * Bulk update vin_trx records
   */
  bulkUpdate: async (ids: number[], data: VinTrxUpdateData) => {
    return prisma.vinTrx.updateMany({
      where: {
        id: { in: ids },
      },
      data,
    });
  },

  /**
   * Export vin_trx records to CSV format
   */
  exportToCsv: async (options: VinTrxQueryOptions = {}) => {
    const result = await vinTrxService.findAll({ ...options, limit: 10000 });

    const headers = [
      'ID', 'Name', 'Email', 'User ID', 'Phone', 'VIN', 'Country',
      'Pack', 'Quantity', 'Amount', 'Payer', 'Date', 'Status', 'Report Status'
    ];

    const csvRows = [
      headers.join(','),
      ...result.data.map(record => [
        record.id,
        record.name || '',
        record.email || '',
        record.user_id || '',
        record.phone || '',
        record.vin || '',
        record.country || '',
        record.pack || '',
        record.quantity || '',
        record.amount || '',
        record.payer || '',
        record.date ? new Date(record.date).toISOString() : '',
        record.status || '',
        record.report_status || '',
      ].map(field => `"${field}"`).join(','))
    ];

    return csvRows.join('\n');
  },
};

export default vinTrxService;
