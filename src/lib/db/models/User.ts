import BaseModel from './BaseModel';

export interface UserData {
  id?: number;
  email: string;
  password?: string; // Hashed password
  firstName?: string;
  lastName?: string;
  phone?: string;
  country?: string;
  isAdmin?: boolean;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

/**
 * User model for handling user data
 */
export class User extends BaseModel<UserData> {
  constructor() {
    super('users');
  }

  /**
   * Find a user by email
   * @param email - The user's email
   * @returns The user if found, null otherwise
   */
  async findByEmail(email: string): Promise<UserData | null> {
    const users = await this.findByField('email', email);
    return users.length > 0 ? users[0] : null;
  }

  /**
   * Find users by country
   * @param country - The country to filter by
   * @returns An array of users from the specified country
   */
  async findByCountry(country: string): Promise<UserData[]> {
    return this.findByField('country', country);
  }

  /**
   * Find admin users
   * @returns An array of admin users
   */
  async findAdmins(): Promise<UserData[]> {
    return this.findByField('isAdmin', true);
  }

  /**
   * Check if a user is an admin
   * @param userId - The user ID
   * @returns True if the user is an admin, false otherwise
   */
  async isAdmin(userId: number): Promise<boolean> {
    const user = await this.findById(userId);
    return user ? !!user.isAdmin : false;
  }

  /**
   * Create a new user
   * @param data - The user data
   * @returns The ID of the created user
   */
  async createUser(data: UserData): Promise<number> {
    const now = new Date().toISOString();
    const userData = {
      ...data,
      createdAt: data.createdAt
        ? (data.createdAt instanceof Date ? data.createdAt.toISOString() : data.createdAt)
        : now,
      updatedAt: data.updatedAt
        ? (data.updatedAt instanceof Date ? data.updatedAt.toISOString() : data.updatedAt)
        : now,
    };
    return this.create(userData);
  }

  /**
   * Update a user
   * @param id - The user ID
   * @param data - The updated data
   * @returns The number of affected rows
   */
  async updateUser(id: number, data: Partial<UserData>): Promise<number> {
    const updateData = {
      ...data,
      updatedAt: new Date().toISOString(),
    };
    return this.update(id, updateData);
  }

  /**
   * Get user reports
   * @param userId - The user ID
   * @returns An array of reports with report type information
   */
  async getUserReports(userId: number): Promise<any[]> {
    const query = `
      SELECT r.*, rt.name as reportTypeName, rt.code as reportTypeCode,
             rt.price, rt.currency, rt.country
      FROM vehicle_reports r
      JOIN report_types rt ON r.reportTypeId = rt.id
      WHERE r.userId = ?
      ORDER BY r.createdAt DESC
    `;

    return this.executeQuery<any[]>(query, [userId]);
  }
}

export default new User();
