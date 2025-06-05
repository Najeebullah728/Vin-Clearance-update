import { NextRequest, NextResponse } from 'next/server';
import VehicleReport from '@/lib/db/models/VehicleReport';

/**
 * GET /api/reports/search?vin=ABC123
 * Search for vehicle reports by VIN
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const vin = searchParams.get('vin');
    
    if (!vin) {
      return NextResponse.json(
        { error: 'VIN parameter is required' },
        { status: 400 }
      );
    }
    
    const reports = await VehicleReport.findByVin(vin);
    
    return NextResponse.json({ 
      reports,
      count: reports.length
    });
  } catch (error) {
    console.error('Error searching reports:', error);
    return NextResponse.json(
      { error: 'Failed to search reports' },
      { status: 500 }
    );
  }
}
