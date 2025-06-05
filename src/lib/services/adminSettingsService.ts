import prisma from '@/lib/prisma';
import { adminService } from '@/lib/services';

export interface AdminSetting {
  id: number;
  key: string;
  value: string;
  description?: string;
  category: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PaymentGatewaySettings {
  authorizeNetEnabled: boolean;
  stripeEnabled: boolean;
}

/**
 * Admin Settings Service
 * Manages application settings stored in the database
 */
export const adminSettingsService = {
  /**
   * Get a setting by key
   */
  async getSetting(key: string): Promise<AdminSetting | null> {
    try {
      const setting = await prisma.$queryRaw<AdminSetting[]>`
        SELECT * FROM admin_settings WHERE \`key\` = ${key} LIMIT 1
      `;
      return setting.length > 0 ? setting[0] : null;
    } catch (error) {
      console.error('Error getting setting:', error);
      return null;
    }
  },

  /**
   * Get settings by category
   */
  async getSettingsByCategory(category: string): Promise<AdminSetting[]> {
    try {
      const settings = await prisma.$queryRaw<AdminSetting[]>`
        SELECT * FROM admin_settings WHERE category = ${category} ORDER BY \`key\`
      `;
      return settings;
    } catch (error) {
      console.error('Error getting settings by category:', error);
      return [];
    }
  },

  /**
   * Set a setting value
   */
  async setSetting(key: string, value: string, description?: string, category: string = 'general'): Promise<boolean> {
    try {
      await prisma.$executeRaw`
        INSERT INTO admin_settings (\`key\`, \`value\`, description, category, createdAt, updatedAt) 
        VALUES (${key}, ${value}, ${description || null}, ${category}, NOW(), NOW())
        ON DUPLICATE KEY UPDATE 
          \`value\` = VALUES(\`value\`),
          description = COALESCE(VALUES(description), description),
          updatedAt = NOW()
      `;
      return true;
    } catch (error) {
      console.error('Error setting value:', error);
      return false;
    }
  },

  /**
   * Get payment gateway settings
   */
  async getPaymentGatewaySettings(): Promise<PaymentGatewaySettings> {
    try {
      const settings = await this.getSettingsByCategory('payment');
      
      const authorizeNetSetting = settings.find(s => s.key === 'payment.authorizenet.enabled');
      const stripeSetting = settings.find(s => s.key === 'payment.stripe.enabled');
      
      return {
        authorizeNetEnabled: authorizeNetSetting?.value === 'true',
        stripeEnabled: stripeSetting?.value === 'true',
      };
    } catch (error) {
      console.error('Error getting payment gateway settings:', error);
      // Return default values if there's an error
      return {
        authorizeNetEnabled: true,
        stripeEnabled: true,
      };
    }
  },

  /**
   * Update payment gateway settings with enhanced logging
   */
  async updatePaymentGatewaySettings(
    settings: Partial<PaymentGatewaySettings>,
    userId?: number,
    ipAddress?: string,
    userAgent?: string
  ): Promise<boolean> {
    try {
      // Get current settings for comparison
      const currentSettings = await this.getPaymentGatewaySettings();

      const updates: Promise<boolean>[] = [];
      const changes: string[] = [];

      if (settings.authorizeNetEnabled !== undefined) {
        updates.push(
          this.setSetting(
            'payment.authorizenet.enabled',
            settings.authorizeNetEnabled.toString(),
            'Enable or disable Authorize.Net payment gateway',
            'payment'
          )
        );

        if (currentSettings.authorizeNetEnabled !== settings.authorizeNetEnabled) {
          changes.push(`Authorize.Net: ${currentSettings.authorizeNetEnabled} → ${settings.authorizeNetEnabled}`);
        }
      }

      if (settings.stripeEnabled !== undefined) {
        updates.push(
          this.setSetting(
            'payment.stripe.enabled',
            settings.stripeEnabled.toString(),
            'Enable or disable Stripe payment gateway',
            'payment'
          )
        );

        if (currentSettings.stripeEnabled !== settings.stripeEnabled) {
          changes.push(`Stripe: ${currentSettings.stripeEnabled} → ${settings.stripeEnabled}`);
        }
      }

      const results = await Promise.all(updates);
      const success = results.every(result => result === true);

      // Log the changes if successful and there were actual changes
      if (success && changes.length > 0 && userId) {
        try {
          await adminService.logAction({
            userId,
            action: 'update_payment_gateways',
            entity: 'admin_settings',
            entityId: 'payment_gateways',
            details: `Payment gateway settings updated: ${changes.join(', ')}`,
            ipAddress,
            userAgent,
          });
        } catch (logError) {
          console.error('Failed to log payment gateway settings update:', logError);
          // Don't fail the operation if logging fails
        }
      }

      return success;
    } catch (error) {
      console.error('Error updating payment gateway settings:', error);

      // Log the error if userId is provided
      if (userId) {
        try {
          await adminService.logAction({
            userId,
            action: 'update_payment_gateways_error',
            entity: 'admin_settings',
            entityId: 'payment_gateways',
            details: `Failed to update payment gateway settings: ${error instanceof Error ? error.message : 'Unknown error'}`,
            ipAddress,
            userAgent,
          });
        } catch (logError) {
          console.error('Failed to log payment gateway settings error:', logError);
        }
      }

      return false;
    }
  },

  /**
   * Toggle Authorize.Net enabled state
   */
  async toggleAuthorizeNet(): Promise<{ success: boolean; enabled: boolean }> {
    try {
      const currentSettings = await this.getPaymentGatewaySettings();
      const newState = !currentSettings.authorizeNetEnabled;
      
      const success = await this.updatePaymentGatewaySettings({
        authorizeNetEnabled: newState
      });
      
      return {
        success,
        enabled: newState
      };
    } catch (error) {
      console.error('Error toggling Authorize.Net:', error);
      return {
        success: false,
        enabled: false
      };
    }
  },

  /**
   * Get all settings
   */
  async getAllSettings(): Promise<AdminSetting[]> {
    try {
      const settings = await prisma.$queryRaw<AdminSetting[]>`
        SELECT * FROM admin_settings ORDER BY category, \`key\`
      `;
      return settings;
    } catch (error) {
      console.error('Error getting all settings:', error);
      return [];
    }
  },

  /**
   * Delete a setting
   */
  async deleteSetting(key: string): Promise<boolean> {
    try {
      await prisma.$executeRaw`
        DELETE FROM admin_settings WHERE \`key\` = ${key}
      `;
      return true;
    } catch (error) {
      console.error('Error deleting setting:', error);
      return false;
    }
  }
};

export default adminSettingsService;
