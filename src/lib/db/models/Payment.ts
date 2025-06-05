import BaseModel from './BaseModel';

export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded';

export interface PaymentData {
  id?: number;
  userId: number;
  reportId: number;
  amount: number;
  currency: string;
  paymentMethod: string;
  transactionId?: string;
  status?: PaymentStatus;
  refundReason?: string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

/**
 * Payment model for handling payment data
 */
export class Payment extends BaseModel<PaymentData> {
  constructor() {
    super('payments');
  }

  /**
   * Find payments by user ID
   * @param userId - The user ID
   * @returns An array of payments
   */
  async findByUserId(userId: number): Promise<PaymentData[]> {
    return this.findByField('userId', userId);
  }

  /**
   * Find payments by report ID
   * @param reportId - The report ID
   * @returns An array of payments
   */
  async findByReportId(reportId: number): Promise<PaymentData[]> {
    return this.findByField('reportId', reportId);
  }

  /**
   * Find payments by status
   * @param status - The payment status
   * @returns An array of payments
   */
  async findByStatus(status: PaymentStatus): Promise<PaymentData[]> {
    return this.findByField('status', status);
  }

  /**
   * Create a new payment
   * @param data - The payment data
   * @returns The ID of the created payment
   */
  async createPayment(data: PaymentData): Promise<number> {
    const now = new Date().toISOString();
    const paymentData = {
      ...data,
      status: data.status || 'pending',
      createdAt: data.createdAt
        ? (data.createdAt instanceof Date ? data.createdAt.toISOString() : data.createdAt)
        : now,
      updatedAt: data.updatedAt
        ? (data.updatedAt instanceof Date ? data.updatedAt.toISOString() : data.updatedAt)
        : now,
    };
    return this.create(paymentData);
  }

  /**
   * Update a payment
   * @param id - The payment ID
   * @param data - The updated data
   * @returns The number of affected rows
   */
  async updatePayment(id: number, data: Partial<PaymentData>): Promise<number> {
    const updateData = {
      ...data,
      updatedAt: new Date().toISOString(),
    };
    return this.update(id, updateData);
  }

  /**
   * Update a payment status
   * @param id - The payment ID
   * @param status - The new status
   * @param reason - The reason for the status change (for refunds)
   * @returns The number of affected rows
   */
  async updateStatus(id: number, status: PaymentStatus, reason?: string): Promise<number> {
    const updateData: Partial<PaymentData> = { status };

    if (status === 'refunded' && reason) {
      updateData.refundReason = reason;
    }

    return this.updatePayment(id, updateData);
  }

  /**
   * Get detailed payment information with user and report details
   * @param id - The payment ID
   * @returns The detailed payment information
   */
  async getDetailedPayment(id: number): Promise<any> {
    const query = `
      SELECT p.*,
             u.email as userEmail, u.firstName, u.lastName,
             r.vin, r.make, r.model, r.year, r.status as reportStatus,
             rt.name as reportTypeName, rt.code as reportTypeCode
      FROM ${this.tableName} p
      JOIN users u ON p.userId = u.id
      JOIN vehicle_reports r ON p.reportId = r.id
      JOIN report_types rt ON r.reportTypeId = rt.id
      WHERE p.id = ?
    `;

    const results = await this.executeQuery<any[]>(query, [id]);
    return results.length > 0 ? results[0] : null;
  }
}

export default new Payment();
