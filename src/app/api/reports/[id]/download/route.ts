import { NextRequest, NextResponse } from 'next/server';
import { vehicleReportService } from '@/lib/services';

/**
 * GET /api/reports/[id]/download
 * Download a completed report as PDF
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const reportId = parseInt(params.id, 10);

    if (isNaN(reportId)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid report ID',
          details: [{ field: 'id', message: 'Report ID must be a valid number' }]
        },
        { status: 400 }
      );
    }

    console.log('Downloading report for ID:', reportId);

    // Find the report
    const report = await vehicleReportService.findById(reportId);

    if (!report) {
      return NextResponse.json(
        {
          success: false,
          error: 'Report not found',
          details: [{ field: 'id', message: 'Report with this ID does not exist' }]
        },
        { status: 404 }
      );
    }

    // Check if report is completed and has data
    if (report.status !== 'completed' || !report.reportData) {
      return NextResponse.json(
        {
          success: false,
          error: 'Report not ready',
          details: [{ 
            field: 'status', 
            message: `Report status: ${report.status}. Report must be completed to download.` 
          }]
        },
        { status: 400 }
      );
    }

    // For now, we'll return a simple PDF response
    // In a real implementation, you would generate a proper PDF from the report data
    const reportContent = generateReportPDF(report);

    // Set appropriate headers for PDF download
    const headers = new Headers();
    headers.set('Content-Type', 'application/pdf');
    headers.set('Content-Disposition', `attachment; filename="vehicle-report-${report.vin}.pdf"`);
    headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    headers.set('Pragma', 'no-cache');
    headers.set('Expires', '0');

    console.log('Report download initiated:', {
      id: report.id,
      vin: report.vin,
      filename: `vehicle-report-${report.vin}.pdf`,
    });

    return new NextResponse(reportContent, {
      status: 200,
      headers,
    });

  } catch (error: any) {
    console.error('Error downloading report:', error);

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to download report',
        details: [{ field: 'download', message: 'An unexpected error occurred' }]
      },
      { status: 500 }
    );
  }
}

/**
 * Generate a simple PDF for the report
 * In a real implementation, you would use a proper PDF library like jsPDF or PDFKit
 */
function generateReportPDF(report: any): Buffer {
  // This is a placeholder implementation
  // In a real application, you would use a PDF generation library
  
  const pdfContent = `
%PDF-1.4
1 0 obj
<<
/Type /Catalog
/Pages 2 0 R
>>
endobj

2 0 obj
<<
/Type /Pages
/Kids [3 0 R]
/Count 1
>>
endobj

3 0 obj
<<
/Type /Page
/Parent 2 0 R
/MediaBox [0 0 612 792]
/Contents 4 0 R
/Resources <<
/Font <<
/F1 5 0 R
>>
>>
>>
endobj

4 0 obj
<<
/Length 200
>>
stream
BT
/F1 12 Tf
50 750 Td
(Vehicle History Report) Tj
0 -20 Td
(VIN: ${report.vin}) Tj
0 -20 Td
(Report Type: ${report.reportType?.name || 'Standard Report'}) Tj
0 -20 Td
(Generated: ${new Date().toLocaleDateString()}) Tj
0 -40 Td
(This is a sample report. In a real implementation,) Tj
0 -20 Td
(this would contain the actual vehicle history data.) Tj
ET
endstream
endobj

5 0 obj
<<
/Type /Font
/Subtype /Type1
/BaseFont /Helvetica
>>
endobj

xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000274 00000 n 
0000000526 00000 n 
trailer
<<
/Size 6
/Root 1 0 R
>>
startxref
623
%%EOF
`;

  return Buffer.from(pdfContent, 'utf-8');
}
