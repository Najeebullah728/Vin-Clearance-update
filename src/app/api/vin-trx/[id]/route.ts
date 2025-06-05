import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { z } from 'zod';

/**
 * GET /api/vin-trx/[id]
 * Get a specific vin_trx record by ID
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id, 10);
    
    if (isNaN(id)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid ID provided',
        },
        { status: 400 }
      );
    }
    
    const vinTrxRecord = await prisma.vinTrx.findUnique({
      where: { id },
    });
    
    if (!vinTrxRecord) {
      return NextResponse.json(
        {
          success: false,
          error: 'VIN transaction record not found',
        },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: vinTrxRecord,
    });
  } catch (error) {
    console.error('Error fetching vin_trx record:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch vin_trx record',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/vin-trx/[id]
 * Update a specific vin_trx record by ID
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id, 10);
    
    if (isNaN(id)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid ID provided',
        },
        { status: 400 }
      );
    }
    
    const body = await request.json();
    
    // Create validation schema for vin_trx update
    const updateVinTrxSchema = z.object({
      name: z.string().optional(),
      email: z.string().email().optional(),
      user_id: z.number().optional(),
      phone: z.string().optional(),
      vin: z.string().max(17).optional(),
      country: z.string().max(100).optional(),
      pack: z.string().max(100).optional(),
      quantity: z.number().optional(),
      amount: z.number().optional(),
      payer: z.string().optional(),
      date: z.string().datetime().optional(),
      status: z.string().max(50).optional(),
      report_status: z.string().max(50).optional(),
    });
    
    const validatedData = updateVinTrxSchema.parse(body);
    
    // Convert date string to Date object if provided
    const data: any = { ...validatedData };
    if (data.date) {
      data.date = new Date(data.date);
    }
    
    // Check if record exists
    const existingRecord = await prisma.vinTrx.findUnique({
      where: { id },
    });
    
    if (!existingRecord) {
      return NextResponse.json(
        {
          success: false,
          error: 'VIN transaction record not found',
        },
        { status: 404 }
      );
    }
    
    const updatedRecord = await prisma.vinTrx.update({
      where: { id },
      data,
    });
    
    return NextResponse.json({
      success: true,
      message: 'VIN transaction record updated successfully',
      data: updatedRecord,
    });
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('Error updating vin_trx record:', error);
    }
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid data provided',
          details: error.errors,
        },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to update vin_trx record',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/vin-trx/[id]
 * Delete a specific vin_trx record by ID
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id, 10);
    
    if (isNaN(id)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid ID provided',
        },
        { status: 400 }
      );
    }
    
    // Check if record exists
    const existingRecord = await prisma.vinTrx.findUnique({
      where: { id },
    });
    
    if (!existingRecord) {
      return NextResponse.json(
        {
          success: false,
          error: 'VIN transaction record not found',
        },
        { status: 404 }
      );
    }
    
    await prisma.vinTrx.delete({
      where: { id },
    });
    
    return NextResponse.json({
      success: true,
      message: 'VIN transaction record deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting vin_trx record:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to delete vin_trx record',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
