import { NextRequest, NextResponse } from 'next/server';
import { isTestCard, isProductionEnvironment, validateCardNumber } from '@/lib/utils/testCardDetection';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { cardNumber } = body;

    if (!cardNumber) {
      return NextResponse.json(
        {
          success: false,
          error: 'Card number is required',
        },
        { status: 400 }
      );
    }

    // Test card detection
    const isTest = isTestCard(cardNumber);
    const isProd = isProductionEnvironment();
    
    // Full validation
    const validation = validateCardNumber(cardNumber);

    return NextResponse.json({
      success: true,
      data: {
        cardNumber: cardNumber.replace(/\d(?=\d{4})/g, '*'), // Mask all but last 4 digits
        isTestCard: isTest,
        isProductionEnvironment: isProd,
        validation: validation,
        environment: {
          NODE_ENV: process.env.NODE_ENV,
          AUTHORIZENET_ENVIRONMENT: process.env.AUTHORIZENET_ENVIRONMENT,
        }
      }
    });

  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
