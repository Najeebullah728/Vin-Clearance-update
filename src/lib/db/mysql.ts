/**
 * MySQL Database Utility
 * 
 * This file provides utility functions for interacting with the MySQL database
 * using Prisma ORM. It includes functions for testing the connection and
 * executing raw SQL queries.
 */

import { PrismaClient } from '@prisma/client';
import { prisma } from '@/lib/prisma';

/**
 * Test the MySQL database connection
 * @returns A promise that resolves to true if the connection is successful, false otherwise
 */
export async function testMySQLConnection(): Promise<boolean> {
  try {
    // Execute a simple query to test the connection
    const result = await prisma.$queryRaw`SELECT 1 as test`;
    console.log('MySQL connection successful', result);
    return true;
  } catch (error) {
    console.error('MySQL connection error:', error);
    return false;
  }
}

/**
 * Execute a raw SQL query on the MySQL database
 * @param query The SQL query to execute
 * @param params The parameters to pass to the query
 * @returns The result of the query
 */
export async function executeRawQuery<T>(query: string, params: any[] = []): Promise<T> {
  try {
    // Use Prisma's $queryRawUnsafe to execute the query
    const result = await prisma.$queryRawUnsafe<T>(query, ...params);
    return result;
  } catch (error) {
    console.error('MySQL query error:', error);
    throw new Error('Failed to execute MySQL query');
  }
}

/**
 * Get the Prisma client instance
 * @returns The Prisma client instance
 */
export function getPrismaClient(): PrismaClient {
  return prisma;
}

/**
 * Close the Prisma client connection
 * This should be called when the application is shutting down
 */
export async function closePrismaConnection(): Promise<void> {
  await prisma.$disconnect();
}

export default {
  testConnection: testMySQLConnection,
  executeRawQuery,
  getPrismaClient,
  closePrismaConnection
};
