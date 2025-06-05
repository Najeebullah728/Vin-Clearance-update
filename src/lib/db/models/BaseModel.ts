import { executeQuery as dbExecuteQuery } from '../index';

/**
 * Base model class that provides common CRUD operations
 * This class should be extended by specific model classes
 */
export default abstract class BaseModel<T> {
  protected tableName: string;

  constructor(tableName: string) {
    this.tableName = tableName;
  }

  /**
   * Execute a SQL query with parameters
   * @param query - The SQL query to execute
   * @param params - The parameters to use in the query
   * @returns The result of the query
   */
  protected async executeQuery<R>(query: string, params: any[] = []): Promise<R> {
    return dbExecuteQuery<R>(query, params);
  }

  /**
   * Find all records in the table
   * @returns An array of records
   */
  async findAll(): Promise<T[]> {
    const query = `SELECT * FROM ${this.tableName}`;
    return this.executeQuery<T[]>(query);
  }

  /**
   * Find a record by its ID
   * @param id - The ID of the record to find
   * @returns The record if found, null otherwise
   */
  async findById(id: number | string): Promise<T | null> {
    const query = `SELECT * FROM ${this.tableName} WHERE id = ?`;
    const results = await this.executeQuery<T[]>(query, [id]);
    return results.length > 0 ? results[0] : null;
  }

  /**
   * Find records by a specific field and value
   * @param field - The field to search by
   * @param value - The value to search for
   * @returns An array of matching records
   */
  async findByField(field: string, value: any): Promise<T[]> {
    const query = `SELECT * FROM ${this.tableName} WHERE ${field} = ?`;
    return this.executeQuery<T[]>(query, [value]);
  }

  /**
   * Create a new record
   * @param data - The data to insert
   * @returns The ID of the inserted record
   */
  async create(data: Partial<T>): Promise<number> {
    const fields = Object.keys(data).join(', ');
    const placeholders = Object.keys(data).map(() => '?').join(', ');
    const values = Object.values(data);

    const query = `INSERT INTO ${this.tableName} (${fields}) VALUES (${placeholders})`;
    const result = await this.executeQuery<any>(query, values);

    // In SQLite, the lastInsertRowid is returned as insertId
    return result.insertId;
  }

  /**
   * Update a record by its ID
   * @param id - The ID of the record to update
   * @param data - The data to update
   * @returns The number of affected rows
   */
  async update(id: number | string, data: Partial<T>): Promise<number> {
    const setClause = Object.keys(data).map(key => `${key} = ?`).join(', ');
    const values = [...Object.values(data), id];

    const query = `UPDATE ${this.tableName} SET ${setClause} WHERE id = ?`;
    const result = await this.executeQuery<any>(query, values);

    // In SQLite, the changes property indicates the number of affected rows
    return result.affectedRows;
  }

  /**
   * Delete a record by its ID
   * @param id - The ID of the record to delete
   * @returns The number of affected rows
   */
  async delete(id: number | string): Promise<number> {
    const query = `DELETE FROM ${this.tableName} WHERE id = ?`;
    const result = await this.executeQuery<any>(query, [id]);

    // In SQLite, the changes property indicates the number of affected rows
    return result.affectedRows;
  }
}
