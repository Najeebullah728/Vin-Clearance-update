import prisma from '../prisma';
import { VehicleReport, Prisma } from '@prisma/client';

export type ReportStatus = 'pending' | 'processing' | 'completed' | 'delivered' | 'failed';

/**
 * Service for handling vehicle report-related database operations
 */
export const vehicleReportService = {
  /**
   * Find all vehicle reports
   */
  findAll: async () => {
    return prisma.vehicleReport.findMany();
  },

  /**
   * Find a vehicle report by ID
   */
  findById: async (id: number) => {
    return prisma.vehicleReport.findUnique({
      where: { id },
    });
  },

  /**
   * Find a vehicle report by ID with detailed information including report type
   */
  findByIdWithDetails: async (id: number) => {
    return prisma.vehicleReport.findUnique({
      where: { id },
      include: {
        reportType: true,
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          }
        }
      }
    });
  },

  /**
   * Find vehicle reports by VIN
   */
  findByVin: async (vin: string) => {
    return prisma.vehicleReport.findMany({
      where: { vin },
    });
  },

  /**
   * Find vehicle reports by user ID
   */
  findByUserId: async (userId: number) => {
    return prisma.vehicleReport.findMany({
      where: { userId },
    });
  },

  /**
   * Find vehicle reports by report type ID
   */
  findByReportTypeId: async (reportTypeId: number) => {
    return prisma.vehicleReport.findMany({
      where: { reportTypeId },
    });
  },

  /**
   * Find vehicle reports by status
   */
  findByStatus: async (status: ReportStatus) => {
    return prisma.vehicleReport.findMany({
      where: { status },
    });
  },

  /**
   * Find a vehicle report by VIN and user ID
   */
  findByVinAndUserId: async (vin: string, userId: number) => {
    return prisma.vehicleReport.findFirst({
      where: {
        vin,
        userId,
      },
    });
  },

  /**
   * Create a new vehicle report
   */
  create: async (data: Prisma.VehicleReportCreateInput) => {
    // Handle reportData conversion if it's an object
    if (data.reportData && typeof data.reportData !== 'string') {
      data.reportData = JSON.stringify(data.reportData);
    }
    
    return prisma.vehicleReport.create({
      data,
    });
  },

  /**
   * Update a vehicle report
   */
  update: async (id: number, data: Prisma.VehicleReportUpdateInput) => {
    // Handle reportData conversion if it's an object
    if (data.reportData && typeof data.reportData !== 'string') {
      data.reportData = JSON.stringify(data.reportData);
    }
    
    return prisma.vehicleReport.update({
      where: { id },
      data,
    });
  },

  /**
   * Update a vehicle report status
   */
  updateStatus: async (id: number, status: ReportStatus) => {
    return prisma.vehicleReport.update({
      where: { id },
      data: { status },
    });
  },

  /**
   * Delete a vehicle report
   */
  delete: async (id: number) => {
    return prisma.vehicleReport.delete({
      where: { id },
    });
  },

  /**
   * Get detailed report with report type information
   */
  getDetailedReport: async (id: number) => {
    return prisma.vehicleReport.findUnique({
      where: { id },
      include: {
        reportType: true,
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  },
};

export default vehicleReportService;
