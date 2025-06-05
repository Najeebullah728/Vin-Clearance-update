/**
 * MySQL Database Connection
 *
 * This file provides a connection to the MySQL database using the mysql2 package.
 * It exports functions for executing queries and testing the connection.
 */

import mysql from 'mysql2/promise';

// Load environment variables
const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_PORT = parseInt(process.env.DB_PORT || '3306', 10);
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_NAME = process.env.DB_NAME || 'vin_clearance_db';

// Connection pool
let pool: mysql.Pool | null = null;

/**
 * Get the MySQL connection pool
 * @returns The MySQL connection pool
 */
function getConnectionPool(): mysql.Pool {
  if (!pool) {
    pool = mysql.createPool({
      host: DB_HOST,
      port: DB_PORT,
      user: DB_USER,
      password: DB_PASSWORD,
      database: DB_NAME,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });
    console.log(`MySQL database connected at: ${DB_HOST}:${DB_PORT}/${DB_NAME}`);
  }
  return pool;
}

/**
 * Execute a SQL query with parameters
 * @param query - The SQL query to execute
 * @param params - The parameters to use in the query
 * @returns The result of the query
 */
export async function executeQuery<T>(query: string, params: any[] = []): Promise<T> {
  try {
    const pool = getConnectionPool();

    // Check if the query is a SELECT query
    const isSelect = query.trim().toLowerCase().startsWith('select');

    const [results, fields] = await pool.execute(query, params);

    if (isSelect) {
      // For SELECT queries, return the results directly
      return results as T;
    } else {
      // For INSERT, UPDATE, DELETE queries, return the result object
      const result = results as mysql.ResultSetHeader;
      return {
        insertId: result.insertId,
        affectedRows: result.affectedRows
      } as unknown as T;
    }
  } catch (error) {
    console.error('MySQL query error:', error);
    throw new Error('Database query failed');
  }
}

/**
 * Test the database connection
 * @returns A promise that resolves to true if the connection is successful, false otherwise
 */
export async function testConnection(): Promise<boolean> {
  try {
    const pool = getConnectionPool();
    const [result] = await pool.execute('SELECT 1 AS test');
    console.log('MySQL connection successful', result);
    return true;
  } catch (error) {
    console.error('MySQL connection error:', error);
    return false;
  }
}

/**
 * Close the database connection
 */
export async function closeConnection(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
    console.log('MySQL connection pool closed');
  }
}

export default {
  executeQuery,
  testConnection,
  closeConnection
};
