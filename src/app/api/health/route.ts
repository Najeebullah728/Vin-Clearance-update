import { NextRequest, NextResponse } from 'next/server';
import { checkDatabaseConnection } from '@/lib/db-pool';

/**
 * GET /api/health
 * Health check endpoint for monitoring and load balancers
 * Returns application and database status
 */
export async function GET(request: NextRequest) {
  const startTime = Date.now();
  
  try {
    // Check database connection
    const isDatabaseHealthy = await checkDatabaseConnection(2000);
    
    // Calculate response time
    const responseTime = Date.now() - startTime;
    
    // Determine overall health status
    const isHealthy = isDatabaseHealthy;
    
    const healthData = {
      status: isHealthy ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      responseTime: `${responseTime}ms`,
      version: process.env.npm_package_version || '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      services: {
        database: {
          status: isDatabaseHealthy ? 'healthy' : 'unhealthy',
          type: 'mysql',
        },
        application: {
          status: 'healthy',
          memory: {
            used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
            total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
            unit: 'MB'
          },
          pid: process.pid,
        }
      }
    };

    // Return appropriate HTTP status code
    const statusCode = isHealthy ? 200 : 503;
    
    return NextResponse.json(healthData, { 
      status: statusCode,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      }
    });
    
  } catch (error) {
    console.error('Health check failed:', error);
    
    const errorData = {
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: 'Health check failed',
      responseTime: `${Date.now() - startTime}ms`,
      environment: process.env.NODE_ENV || 'development',
    };
    
    return NextResponse.json(errorData, { 
      status: 503,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      }
    });
  }
}
