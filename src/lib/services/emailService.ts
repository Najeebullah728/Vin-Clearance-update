import nodemailer from 'nodemailer';
import { notificationService } from './notificationService';

/**
 * Email service configuration
 */
interface EmailConfig {
  host: string;
  port: number;
  secure: boolean;
  auth: {
    user: string;
    pass: string;
  };
}

/**
 * Email template data interfaces
 */
interface PaymentConfirmationData {
  customerName: string;
  customerEmail: string;
  transactionId: string;
  amount: number;
  currency: string;
  vin: string;
  reportType: string;
  reportId: number;
  paymentDate: string;
  estimatedProcessingTime: string;
}

interface ReportDeliveryData {
  customerName: string;
  customerEmail: string;
  transactionId: string;
  amount: number;
  currency: string;
  vin: string;
  reportType: string;
  reportId: number;
  paymentDate: string;
  deliveryDate: string;
  downloadUrl?: string;
}

interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

/**
 * Email service for sending notifications
 */
export class EmailService {
  private transporter: nodemailer.Transporter | null = null;
  private config: EmailConfig;

  constructor() {
    this.config = {
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_PORT === '465', // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER || '',
        pass: process.env.SMTP_PASSWORD || '',
      },
    };

    // Don't initialize transporter automatically to avoid SMTP warnings
    // this.initializeTransporter();
  }

  /**
   * Initialize the email transporter
   */
  private async initializeTransporter() {
    try {
      if (!this.config.auth.user || !this.config.auth.pass) {
        // Email service not configured - silently skip initialization
        return;
      }

      this.transporter = nodemailer.createTransporter(this.config);

      // Verify connection
      await this.transporter.verify();
      console.log('Email service initialized successfully');
    } catch (error) {
      console.error('Failed to initialize email service:', error);
      this.transporter = null;
    }
  }

  /**
   * Send payment confirmation email
   */
  async sendPaymentConfirmation(data: PaymentConfirmationData): Promise<boolean> {
    if (!this.transporter) {
      // Email service not available - silently skip
      return false;
    }

    try {
      const template = this.generatePaymentConfirmationTemplate(data);

      const mailOptions = {
        from: `${process.env.FROM_NAME || 'VIN Clearance'} <${process.env.FROM_EMAIL || 'noreply@vinclearance.com'}>`,
        to: data.customerEmail,
        subject: template.subject,
        html: template.html,
        text: template.text,
      };

      const result = await this.transporter.sendMail(mailOptions);
      console.log('Payment confirmation email sent:', result.messageId);
      return true;
    } catch (error) {
      console.error('Failed to send payment confirmation email:', error);
      return false;
    }
  }

  /**
   * Send report delivery confirmation email with transaction receipt
   */
  async sendReportDeliveryConfirmation(data: ReportDeliveryData): Promise<boolean> {
    if (!this.transporter) {
      // Email service not available - silently skip
      return false;
    }

    try {
      const template = this.generateReportDeliveryTemplate(data);

      const mailOptions = {
        from: `${process.env.FROM_NAME || 'VIN Clearance'} <${process.env.FROM_EMAIL || 'noreply@vinclearance.com'}>`,
        to: data.customerEmail,
        subject: template.subject,
        html: template.html,
        text: template.text,
      };

      const result = await this.transporter.sendMail(mailOptions);
      console.log('Report delivery confirmation email sent:', result.messageId);
      return true;
    } catch (error) {
      console.error('Failed to send report delivery confirmation email:', error);
      return false;
    }
  }

  /**
   * Generate payment confirmation email template
   */
  private generatePaymentConfirmationTemplate(data: PaymentConfirmationData): EmailTemplate {
    const subject = `Payment Confirmation - VIN Report for ${data.vin}`;
    
    const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Payment Confirmation</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #2563eb; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f9f9f9; }
        .details { background: white; padding: 15px; margin: 15px 0; border-radius: 5px; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        .button { display: inline-block; padding: 12px 24px; background: #2563eb; color: white; text-decoration: none; border-radius: 5px; margin: 10px 0; }
        .success-icon { color: #10b981; font-size: 24px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>✅ Payment Successful!</h1>
            <p>Thank you for your purchase, ${data.customerName}</p>
        </div>
        
        <div class="content">
            <h2>Payment Confirmation</h2>
            <p>Your payment has been processed successfully. Here are your transaction details:</p>
            
            <div class="details">
                <h3>Transaction Details</h3>
                <p><strong>Transaction ID:</strong> ${data.transactionId}</p>
                <p><strong>Amount:</strong> ${data.currency.toUpperCase()} $${data.amount.toFixed(2)}</p>
                <p><strong>Payment Date:</strong> ${data.paymentDate}</p>
                <p><strong>Customer Email:</strong> ${data.customerEmail}</p>
            </div>
            
            <div class="details">
                <h3>Order Summary</h3>
                <p><strong>Report Type:</strong> ${data.reportType}</p>
                <p><strong>VIN Number:</strong> ${data.vin}</p>
                <p><strong>Report ID:</strong> #${data.reportId}</p>
            </div>
            
            <div class="details">
                <h3>Next Steps</h3>
                <p><strong>Processing Time:</strong> ${data.estimatedProcessingTime}</p>
                <p>Your vehicle history report is being generated. You will receive another email with the download link once it's ready.</p>
                <p>You can also check the status of your report by visiting your account dashboard.</p>
                
                <a href="${process.env.NEXTAUTH_URL}/reports/${data.reportId}" class="button">View Report Status</a>
            </div>
            
            <div class="details">
                <h3>Need Help?</h3>
                <p>If you have any questions about your order, please contact our support team:</p>
                <p>📧 Email: support@vinclearance.com</p>
                <p>📞 Phone: 1-800-VIN-HELP</p>
                <p>🕒 Hours: Monday-Friday, 9 AM - 6 PM EST</p>
            </div>
        </div>
        
        <div class="footer">
            <p>This email was sent to ${data.customerEmail}</p>
            <p>© ${new Date().getFullYear()} VIN Clearance. All rights reserved.</p>
            <p>If you did not make this purchase, please contact us immediately.</p>
        </div>
    </div>
</body>
</html>`;

    const text = `
Payment Confirmation - VIN Report for ${data.vin}

Dear ${data.customerName},

Your payment has been processed successfully!

Transaction Details:
- Transaction ID: ${data.transactionId}
- Amount: ${data.currency.toUpperCase()} $${data.amount.toFixed(2)}
- Payment Date: ${data.paymentDate}

Order Summary:
- Report Type: ${data.reportType}
- VIN Number: ${data.vin}
- Report ID: #${data.reportId}

Next Steps:
Your vehicle history report is being generated and will be ready in ${data.estimatedProcessingTime}.
You will receive another email with the download link once it's ready.

Need Help?
Email: support@vinclearance.com
Phone: 1-800-VIN-HELP
Hours: Monday-Friday, 9 AM - 6 PM EST

Thank you for choosing VIN Clearance!
`;

    return { subject, html, text };
  }

  /**
   * Generate report delivery confirmation email template
   */
  private generateReportDeliveryTemplate(data: ReportDeliveryData): EmailTemplate {
    const subject = `Report Delivered - Transaction Receipt for VIN ${data.vin}`;

    const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Report Delivered - Transaction Receipt</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #16a34a; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f9f9f9; }
        .details { background: white; padding: 15px; margin: 15px 0; border-radius: 5px; }
        .receipt-section { background: #f0f9ff; border: 1px solid #0ea5e9; padding: 15px; margin: 15px 0; border-radius: 5px; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        .button { display: inline-block; padding: 12px 24px; background: #16a34a; color: white; text-decoration: none; border-radius: 5px; margin: 10px 0; }
        .status-delivered { color: #16a34a; font-weight: bold; font-size: 18px; }
        .transaction-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e5e7eb; }
        .transaction-row:last-child { border-bottom: none; font-weight: bold; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>✅ Report Delivered Successfully</h1>
            <p class="status-delivered">Your VIN Report is Ready!</p>
        </div>

        <div class="content">
            <h2>Dear ${data.customerName},</h2>

            <p>Great news! Your vehicle history report has been successfully delivered. Below is your transaction receipt and report details.</p>

            <div class="receipt-section">
                <h3>📄 Transaction Receipt</h3>
                <div class="transaction-row">
                    <span>Transaction ID:</span>
                    <span><strong>${data.transactionId}</strong></span>
                </div>
                <div class="transaction-row">
                    <span>Amount Paid:</span>
                    <span><strong>${data.currency.toUpperCase()} $${data.amount.toFixed(2)}</strong></span>
                </div>
                <div class="transaction-row">
                    <span>Payment Date:</span>
                    <span>${data.paymentDate}</span>
                </div>
                <div class="transaction-row">
                    <span>Delivery Date:</span>
                    <span>${data.deliveryDate}</span>
                </div>
                <div class="transaction-row">
                    <span>Status:</span>
                    <span class="status-delivered">DELIVERED</span>
                </div>
            </div>

            <div class="details">
                <h3>📋 Report Details</h3>
                <p><strong>Report Type:</strong> ${data.reportType}</p>
                <p><strong>VIN Number:</strong> ${data.vin}</p>
                <p><strong>Report ID:</strong> #${data.reportId}</p>
            </div>

            ${data.downloadUrl ? `
            <div class="details">
                <h3>📥 Download Your Report</h3>
                <p>Your comprehensive vehicle history report is ready for download:</p>
                <a href="${data.downloadUrl}" class="button">Download Report</a>
                <p><small>This download link will remain active for 30 days.</small></p>
            </div>
            ` : ''}

            <div class="details">
                <h3>📞 Need Help?</h3>
                <p>If you have any questions about your report or need assistance:</p>
                <ul>
                    <li>Email: support@vinclearance.com</li>
                    <li>Phone: 1-800-VIN-HELP</li>
                    <li>Hours: Monday-Friday, 9 AM - 6 PM EST</li>
                </ul>
            </div>
        </div>

        <div class="footer">
            <p>This email was sent to ${data.customerEmail}</p>
            <p>© ${new Date().getFullYear()} VIN Clearance. All rights reserved.</p>
            <p>Thank you for choosing VIN Clearance for your vehicle history needs!</p>
        </div>
    </div>
</body>
</html>`;

    const text = `
Report Delivered - Transaction Receipt for VIN ${data.vin}

Dear ${data.customerName},

Great news! Your vehicle history report has been successfully delivered.

TRANSACTION RECEIPT:
- Transaction ID: ${data.transactionId}
- Amount Paid: ${data.currency.toUpperCase()} $${data.amount.toFixed(2)}
- Payment Date: ${data.paymentDate}
- Delivery Date: ${data.deliveryDate}
- Status: DELIVERED

REPORT DETAILS:
- Report Type: ${data.reportType}
- VIN Number: ${data.vin}
- Report ID: #${data.reportId}

${data.downloadUrl ? `
DOWNLOAD YOUR REPORT:
${data.downloadUrl}
(This link will remain active for 30 days)
` : ''}

NEED HELP?
Email: support@vinclearance.com
Phone: 1-800-VIN-HELP
Hours: Monday-Friday, 9 AM - 6 PM EST

Thank you for choosing VIN Clearance!
`;

    return { subject, html, text };
  }

  /**
   * Send report ready notification
   */
  async sendReportReadyNotification(customerEmail: string, reportId: number, vin: string): Promise<boolean> {
    if (!this.transporter) {
      // Email service not available - silently skip
      return false;
    }

    try {
      const subject = `Your VIN Report is Ready - ${vin}`;
      const downloadUrl = `${process.env.NEXTAUTH_URL}/reports/${reportId}/download`;
      
      const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Report Ready</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #10b981; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f9f9f9; }
        .button { display: inline-block; padding: 12px 24px; background: #10b981; color: white; text-decoration: none; border-radius: 5px; margin: 10px 0; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🎉 Your Report is Ready!</h1>
        </div>
        <div class="content">
            <p>Your vehicle history report for VIN <strong>${vin}</strong> has been generated and is ready for download.</p>
            <a href="${downloadUrl}" class="button">Download Your Report</a>
            <p>This download link will be valid for 30 days.</p>
        </div>
    </div>
</body>
</html>`;

      const text = `Your VIN Report is Ready - ${vin}\n\nYour vehicle history report for VIN ${vin} is ready for download.\nDownload: ${downloadUrl}\n\nThis link is valid for 30 days.`;

      const mailOptions = {
        from: `${process.env.FROM_NAME || 'VIN Clearance'} <${process.env.FROM_EMAIL || 'noreply@vinclearance.com'}>`,
        to: customerEmail,
        subject,
        html,
        text,
      };

      const result = await this.transporter.sendMail(mailOptions);
      console.log('Report ready notification sent:', result.messageId);
      return true;
    } catch (error) {
      console.error('Failed to send report ready notification:', error);
      return false;
    }
  }
}

// Export singleton instance
export const emailService = new EmailService();
