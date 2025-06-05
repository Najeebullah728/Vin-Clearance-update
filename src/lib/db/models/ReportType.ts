import BaseModel from './BaseModel';

export interface ReportTypeFeature {
  name: string;
  included: boolean;
}

export interface ReportTypeData {
  id?: number;
  name: string;
  code: string;
  description?: string;
  price: number;
  currency: string;
  country?: string;
  features?: ReportTypeFeature[] | string;
  isActive: boolean;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

/**
 * ReportType model for handling report type data
 */
export class ReportType extends BaseModel<ReportTypeData> {
  constructor() {
    super('report_types');
  }

  /**
   * Find a report type by code
   * @param code - The report type code
   * @returns The report type if found, null otherwise
   */
  async findByCode(code: string): Promise<ReportTypeData | null> {
    const reportTypes = await this.findByField('code', code);
    return reportTypes.length > 0 ? reportTypes[0] : null;
  }

  /**
   * Find all active report types
   * @returns An array of active report types
   */
  async findAllActive(): Promise<ReportTypeData[]> {
    const query = `SELECT * FROM ${this.tableName} WHERE isActive = true`;
    return this.executeQuery<ReportTypeData[]>(query);
  }

  /**
   * Find report types by country
   * @param country - The country to filter by
   * @returns An array of report types for the specified country
   */
  async findByCountry(country: string): Promise<ReportTypeData[]> {
    const query = `SELECT * FROM ${this.tableName} WHERE country = ? AND isActive = true`;
    return this.executeQuery<ReportTypeData[]>(query, [country]);
  }

  /**
   * Create a new report type
   * @param data - The report type data
   * @returns The ID of the created report type
   */
  async createReportType(data: ReportTypeData): Promise<number> {
    const now = new Date().toISOString();

    // Convert features array to JSON string if it exists and is an array
    let featuresStr: string | undefined = undefined;
    if (data.features) {
      if (typeof data.features === 'string') {
        featuresStr = data.features;
      } else {
        featuresStr = JSON.stringify(data.features);
      }
    }

    const reportTypeData = {
      ...data,
      features: featuresStr,
      createdAt: data.createdAt
        ? (data.createdAt instanceof Date ? data.createdAt.toISOString() : data.createdAt)
        : now,
      updatedAt: data.updatedAt
        ? (data.updatedAt instanceof Date ? data.updatedAt.toISOString() : data.updatedAt)
        : now,
    };

    return this.create(reportTypeData);
  }

  /**
   * Update a report type
   * @param id - The report type ID
   * @param data - The updated data
   * @returns The number of affected rows
   */
  async updateReportType(id: number, data: Partial<ReportTypeData>): Promise<number> {
    // Convert features array to JSON string if it exists and is an array
    let featuresStr: string | undefined = undefined;
    if (data.features) {
      if (typeof data.features === 'string') {
        featuresStr = data.features;
      } else {
        featuresStr = JSON.stringify(data.features);
      }
    }

    const updateData = {
      ...data,
      features: featuresStr,
      updatedAt: new Date().toISOString(),
    };

    return this.update(id, updateData);
  }
}

export default new ReportType();
