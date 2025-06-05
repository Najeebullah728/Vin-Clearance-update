import { NextRequest, NextResponse } from 'next/server';
import { checkDatabaseConnection } from '@/lib/db-pool';
import prisma from '@/lib/prisma';

/**
 * GET /api/db-test
 * Database connection test endpoint
 * Used by DatabaseStatus component and admin interface
 */
export async function GET(request: NextRequest) {
  try {
    // Test basic database connection
    const isConnected = await checkDatabaseConnection(3000);
    
    if (!isConnected) {
      return NextResponse.json({
        status: 'error',
        message: 'Database connection failed',
        timestamp: new Date().toISOString(),
      }, { status: 503 });
    }

    // Test database operations
    try {
      // Try to query a simple table to ensure database is accessible
      const userCount = await prisma.user.count();
      const reportCount = await prisma.vehicleReport.count();
      
      return NextResponse.json({
        status: 'success',
        message: 'Database connection successful',
        timestamp: new Date().toISOString(),
        details: {
          userCount,
          reportCount,
          connectionPool: 'active',
        }
      });
      
    } catch (queryError) {
      console.error('Database query test failed:', queryError);
      
      return NextResponse.json({
        status: 'error',
        message: 'Database connected but queries failed',
        timestamp: new Date().toISOString(),
        error: process.env.NODE_ENV === 'development' ? String(queryError) : 'Query execution failed'
      }, { status: 503 });
    }
    
  } catch (error) {
    console.error('Database test failed:', error);
    
    return NextResponse.json({
      status: 'error',
      message: 'Database test failed',
      timestamp: new Date().toISOString(),
      error: process.env.NODE_ENV === 'development' ? String(error) : 'Connection test failed'
    }, { status: 503 });
  }
}
