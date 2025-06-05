import prisma from '../prisma';
import { ReportType, Prisma } from '@prisma/client';

/**
 * Service for handling report type-related database operations
 */
export const reportTypeService = {
  /**
   * Find all report types
   */
  findAll: async () => {
    return prisma.reportType.findMany();
  },

  /**
   * Find a report type by ID
   */
  findById: async (id: number) => {
    return prisma.reportType.findUnique({
      where: { id },
    });
  },

  /**
   * Find a report type by code
   */
  findByCode: async (code: string) => {
    return prisma.reportType.findUnique({
      where: { code },
    });
  },

  /**
   * Find all active report types
   */
  findAllActive: async () => {
    return prisma.reportType.findMany({
      where: { isActive: true },
    });
  },

  /**
   * Find report types by country
   */
  findByCountry: async (country: string) => {
    return prisma.reportType.findMany({
      where: { 
        country,
        isActive: true,
      },
    });
  },

  /**
   * Create a new report type
   */
  create: async (data: Prisma.ReportTypeCreateInput) => {
    // Handle features conversion if it's an array
    if (data.features && typeof data.features !== 'string') {
      data.features = JSON.stringify(data.features);
    }
    
    return prisma.reportType.create({
      data,
    });
  },

  /**
   * Update a report type
   */
  update: async (id: number, data: Prisma.ReportTypeUpdateInput) => {
    // Handle features conversion if it's an array
    if (data.features && typeof data.features !== 'string') {
      data.features = JSON.stringify(data.features);
    }
    
    return prisma.reportType.update({
      where: { id },
      data,
    });
  },

  /**
   * Delete a report type
   */
  delete: async (id: number) => {
    return prisma.reportType.delete({
      where: { id },
    });
  },
};

export default reportTypeService;
