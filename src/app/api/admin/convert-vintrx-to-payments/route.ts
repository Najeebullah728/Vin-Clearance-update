import { NextRequest, NextResponse } from 'next/server';
import { vinTrxToPaymentService } from '@/lib/services/vinTrxToPaymentService';

/**
 * POST /api/admin/convert-vintrx-to-payments
 * Convert VIN transaction data to payment records
 * Can convert a single transaction or all transactions
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { vinTrxId, convertAll } = body;

    console.log('VIN transaction to payment conversion request:', { vinTrxId, convertAll });

    if (convertAll) {
      // Convert all VIN transactions
      const results = await vinTrxToPaymentService.convertAllVinTrxToPayments();

      return NextResponse.json({
        success: true,
        message: `Conversion completed: ${results.converted}/${results.processed} transactions converted`,
        data: {
          processed: results.processed,
          converted: results.converted,
          skipped: results.skipped,
          errors: results.errors,
          hasErrors: results.errors.length > 0
        }
      });

    } else if (vinTrxId) {
      // Convert single VIN transaction
      const result = await vinTrxToPaymentService.convertVinTrxToPayment(parseInt(vinTrxId, 10));

      if (result.success) {
        return NextResponse.json({
          success: true,
          message: result.message,
          data: {
            paymentId: result.paymentId
          }
        });
      } else {
        return NextResponse.json({
          success: false,
          error: result.message
        }, { status: 400 });
      }

    } else {
      return NextResponse.json({
        success: false,
        error: 'Either vinTrxId or convertAll parameter is required'
      }, { status: 400 });
    }

  } catch (error: any) {
    console.error('Error in VIN transaction to payment conversion:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to convert VIN transaction to payment',
        details: [{ 
          field: 'conversion', 
          message: process.env.NODE_ENV === 'development' ? error.message : 'Conversion process failed'
        }]
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/admin/convert-vintrx-to-payments
 * Get conversion statistics
 */
export async function GET(request: NextRequest) {
  try {
    console.log('Getting VIN transaction to payment conversion statistics');

    const stats = await vinTrxToPaymentService.getConversionStats();

    return NextResponse.json({
      success: true,
      data: stats
    });

  } catch (error: any) {
    console.error('Error getting conversion statistics:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to get conversion statistics',
        details: [{ 
          field: 'stats', 
          message: process.env.NODE_ENV === 'development' ? error.message : 'Statistics retrieval failed'
        }]
      },
      { status: 500 }
    );
  }
}
