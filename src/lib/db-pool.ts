import { PrismaClient } from '@prisma/client';

// Global variable to store the Prisma client instance
declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

// Database connection pool configuration
const createPrismaClient = () => {
  return new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    datasources: {
      db: {
        url: process.env.DATABASE_URL,
      },
    },
    // Connection pool settings for better performance
    __internal: {
      engine: {
        connectTimeout: 5000, // 5 seconds instead of default 10
        pool: {
          timeout: 5000, // 5 seconds
          idleTimeout: 300000, // 5 minutes
          maxConnections: 10, // Maximum connections in pool
          minConnections: 2, // Minimum connections to maintain
        },
      },
    },
  });
};

// Singleton pattern for Prisma client to avoid connection issues
const prisma = globalThis.__prisma || createPrismaClient();

if (process.env.NODE_ENV === 'development') {
  globalThis.__prisma = prisma;
}

// Connection health check with timeout
export const checkDatabaseConnection = async (timeoutMs: number = 2000): Promise<boolean> => {
  try {
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Database connection timeout')), timeoutMs);
    });

    await Promise.race([
      prisma.$queryRaw`SELECT 1`,
      timeoutPromise
    ]);

    return true;
  } catch (error) {
    console.error('Database connection check failed:', error);
    return false;
  }
};

// Optimized query helper with connection retry
export const executeWithRetry = async <T>(
  operation: () => Promise<T>,
  maxRetries: number = 2,
  timeoutMs: number = 5000
): Promise<T> => {
  let lastError: Error;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('Query timeout')), timeoutMs);
      });

      const result = await Promise.race([
        operation(),
        timeoutPromise
      ]);

      return result;
    } catch (error) {
      lastError = error as Error;
      console.error(`Database operation attempt ${attempt} failed:`, error);

      if (attempt < maxRetries) {
        // Wait before retry with exponential backoff
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 100));
      }
    }
  }

  throw lastError!;
};

// Graceful shutdown
export const disconnectDatabase = async (): Promise<void> => {
  try {
    await prisma.$disconnect();
  } catch (error) {
    console.error('Error disconnecting from database:', error);
  }
};

// Process cleanup
if (typeof process !== 'undefined') {
  process.on('beforeExit', disconnectDatabase);
  process.on('SIGINT', disconnectDatabase);
  process.on('SIGTERM', disconnectDatabase);
}

export default prisma;
