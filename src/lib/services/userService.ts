import prisma from '../prisma';
import { User, Prisma } from '@prisma/client';
import passwordService from './passwordService';

/**
 * Service for handling user-related database operations
 */
export const userService = {
  /**
   * Find all users
   */
  findAll: async () => {
    return prisma.user.findMany();
  },

  /**
   * Find a user by ID
   */
  findById: async (id: number) => {
    return prisma.user.findUnique({
      where: { id },
    });
  },

  /**
   * Find a user by email
   */
  findByEmail: async (email: string) => {
    return prisma.user.findUnique({
      where: { email },
    });
  },

  /**
   * Find users by country
   */
  findByCountry: async (country: string) => {
    return prisma.user.findMany({
      where: { country },
    });
  },

  /**
   * Create a new user with hashed password
   */
  create: async (data: Prisma.UserCreateInput) => {
    // If password is provided, hash it before storing
    if (data.password) {
      data.password = await passwordService.hashPassword(data.password);
    }

    return prisma.user.create({
      data,
    });
  },

  /**
   * Update a user
   */
  update: async (id: number, data: Prisma.UserUpdateInput) => {
    // If password is being updated, hash it before storing
    if (data.password && typeof data.password === 'string') {
      data.password = await passwordService.hashPassword(data.password);
    }

    return prisma.user.update({
      where: { id },
      data,
    });
  },

  /**
   * Change a user's password
   */
  changePassword: async (id: number, currentPassword: string, newPassword: string): Promise<boolean> => {
    // Find the user
    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      return false;
    }

    // Verify the current password
    const isPasswordValid = await passwordService.verifyPassword(currentPassword, user.password);

    if (!isPasswordValid) {
      return false;
    }

    // Hash and update the new password
    const hashedPassword = await passwordService.hashPassword(newPassword);

    await prisma.user.update({
      where: { id },
      data: { password: hashedPassword },
    });

    return true;
  },

  /**
   * Delete a user
   */
  delete: async (id: number) => {
    return prisma.user.delete({
      where: { id },
    });
  },

  /**
   * Get user reports with report type information
   */
  getUserReports: async (userId: number) => {
    return prisma.vehicleReport.findMany({
      where: { userId },
      include: {
        reportType: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  },
};

export default userService;
