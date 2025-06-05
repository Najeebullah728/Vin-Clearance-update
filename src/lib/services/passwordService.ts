import bcrypt from 'bcrypt';

/**
 * Service for handling password-related operations
 */
export const passwordService = {
  /**
   * Hash a password using bcrypt
   * @param password - The plain text password to hash
   * @returns The hashed password
   */
  hashPassword: async (password: string): Promise<string> => {
    // Use a salt factor of 12 rounds (recommended for security/performance balance)
    const saltRounds = 12;
    return bcrypt.hash(password, saltRounds);
  },

  /**
   * Verify a password against a hash
   * @param password - The plain text password to verify
   * @param hash - The hashed password to compare against
   * @returns True if the password matches the hash, false otherwise
   */
  verifyPassword: async (password: string, hash: string): Promise<boolean> => {
    return bcrypt.compare(password, hash);
  },

  /**
   * Generate a secure random password
   * @param length - The length of the password to generate (default: 12)
   * @returns A random password
   */
  generateRandomPassword: (length: number = 12): string => {
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()-_=+';
    let password = '';
    
    // Ensure at least one character from each category
    password += charset.substring(0, 26).charAt(Math.floor(Math.random() * 26)); // lowercase
    password += charset.substring(26, 52).charAt(Math.floor(Math.random() * 26)); // uppercase
    password += charset.substring(52, 62).charAt(Math.floor(Math.random() * 10)); // number
    password += charset.substring(62).charAt(Math.floor(Math.random() * (charset.length - 62))); // special
    
    // Fill the rest of the password
    for (let i = 4; i < length; i++) {
      password += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    
    // Shuffle the password characters
    return password.split('').sort(() => 0.5 - Math.random()).join('');
  },

  /**
   * Check if a password meets security requirements
   * @param password - The password to check
   * @returns An object with validation result and message
   */
  validatePasswordStrength: (password: string): { isValid: boolean; message: string } => {
    if (password.length < 8) {
      return { isValid: false, message: 'Password must be at least 8 characters long' };
    }
    
    if (!/[A-Z]/.test(password)) {
      return { isValid: false, message: 'Password must contain at least one uppercase letter' };
    }
    
    if (!/[a-z]/.test(password)) {
      return { isValid: false, message: 'Password must contain at least one lowercase letter' };
    }
    
    if (!/[0-9]/.test(password)) {
      return { isValid: false, message: 'Password must contain at least one number' };
    }
    
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      return { isValid: false, message: 'Password must contain at least one special character' };
    }
    
    return { isValid: true, message: 'Password meets all requirements' };
  }
};

export default passwordService;
