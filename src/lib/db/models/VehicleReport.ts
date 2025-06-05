import BaseModel from './BaseModel';

export type ReportStatus = 'pending' | 'processing' | 'completed' | 'delivered' | 'failed';

export interface VehicleReportData {
  id?: number;
  vin: string;
  make?: string;
  model?: string;
  year?: number;
  reportTypeId: number;
  reportData?: string; // JSON string containing the full report data
  userId?: number;
  status?: ReportStatus;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

/**
 * Vehicle Report model for handling vehicle history reports
 */
export class VehicleReport extends BaseModel<VehicleReportData> {
  constructor() {
    super('vehicle_reports');
  }

  /**
   * Find a report by VIN
   * @param vin - The Vehicle Identification Number
   * @returns The vehicle report if found
   */
  async findByVin(vin: string): Promise<VehicleReportData[]> {
    return this.findByField('vin', vin);
  }

  /**
   * Find reports by user ID
   * @param userId - The user ID
   * @returns An array of vehicle reports
   */
  async findByUserId(userId: number): Promise<VehicleReportData[]> {
    return this.findByField('userId', userId);
  }

  /**
   * Find reports by report type ID
   * @param reportTypeId - The report type ID
   * @returns An array of vehicle reports
   */
  async findByReportTypeId(reportTypeId: number): Promise<VehicleReportData[]> {
    return this.findByField('reportTypeId', reportTypeId);
  }

  /**
   * Find reports by status
   * @param status - The report status
   * @returns An array of vehicle reports
   */
  async findByStatus(status: ReportStatus): Promise<VehicleReportData[]> {
    return this.findByField('status', status);
  }

  /**
   * Find a report by VIN and user ID
   * @param vin - The Vehicle Identification Number
   * @param userId - The user ID
   * @returns The vehicle report if found
   */
  async findByVinAndUserId(vin: string, userId: number): Promise<VehicleReportData | null> {
    const query = `SELECT * FROM ${this.tableName} WHERE vin = ? AND userId = ?`;
    const results = await this.executeQuery<VehicleReportData[]>(query, [vin, userId]);
    return results.length > 0 ? results[0] : null;
  }

  /**
   * Create a new vehicle report
   * @param data - The vehicle report data
   * @returns The ID of the created report
   */
  async createReport(data: VehicleReportData): Promise<number> {
    const now = new Date().toISOString();
    const reportData = {
      ...data,
      status: data.status || 'pending',
      createdAt: data.createdAt
        ? (data.createdAt instanceof Date ? data.createdAt.toISOString() : data.createdAt)
        : now,
      updatedAt: data.updatedAt
        ? (data.updatedAt instanceof Date ? data.updatedAt.toISOString() : data.updatedAt)
        : now,
    };
    return this.create(reportData);
  }

  /**
   * Update a vehicle report
   * @param id - The report ID
   * @param data - The updated data
   * @returns The number of affected rows
   */
  async updateReport(id: number, data: Partial<VehicleReportData>): Promise<number> {
    const updateData = {
      ...data,
      updatedAt: new Date().toISOString(),
    };
    return this.update(id, updateData);
  }

  /**
   * Update a vehicle report status
   * @param id - The report ID
   * @param status - The new status
   * @returns The number of affected rows
   */
  async updateStatus(id: number, status: ReportStatus): Promise<number> {
    return this.updateReport(id, { status });
  }

  /**
   * Get detailed report with report type information
   * @param id - The report ID
   * @returns The detailed report with report type information
   */
  async getDetailedReport(id: number): Promise<any> {
    const query = `
      SELECT r.*, rt.name as reportTypeName, rt.code as reportTypeCode,
             rt.price, rt.currency, rt.country, rt.features
      FROM ${this.tableName} r
      JOIN report_types rt ON r.reportTypeId = rt.id
      WHERE r.id = ?
    `;

    const results = await this.executeQuery<any[]>(query, [id]);
    return results.length > 0 ? results[0] : null;
  }
}

export default new VehicleReport();
