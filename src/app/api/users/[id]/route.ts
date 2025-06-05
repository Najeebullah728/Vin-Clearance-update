import { NextRequest, NextResponse } from 'next/server';
import User, { UserData } from '@/lib/db/models/User';

interface Params {
  params: Promise<{
    id: string;
  }>;
}

/**
 * GET /api/users/[id]
 * Get a user by ID
 */
export async function GET(request: NextRequest, { params }: Params) {
  try {
    // Must await the entire params object in Next.js 15.3.2
    const { id } = await params;
    const includeReports = request.nextUrl.searchParams.get('includeReports') === 'true';

    // Check if the ID is an email
    let user;
    if (id.includes('@')) {
      user = await User.findByEmail(id);
    } else {
      user = await User.findById(id);
    }

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // If includeReports is true, get the user's reports
    let reports = [];
    if (includeReports && user.id) {
      reports = await User.getUserReports(user.id);
    }

    // Remove password from response
    const { password, ...userData } = user;

    return NextResponse.json({
      user: userData,
      reports: includeReports ? reports : undefined
    });
  } catch (error) {
    console.error(`Error fetching user:`, error);
    return NextResponse.json(
      { error: 'Failed to fetch user' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/users/[id]
 * Update a user
 */
export async function PUT(request: NextRequest, { params }: Params) {
  try {
    // Must await the entire params object in Next.js 15.3.2
    const { id } = await params;
    const data = await request.json();

    // Check if user exists
    const existingUser = await User.findById(id);
    if (!existingUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Update the user
    const affectedRows = await User.updateUser(Number(id), data as Partial<UserData>);

    return NextResponse.json({
      message: 'User updated successfully',
      affectedRows
    });
  } catch (error) {
    console.error(`Error updating user:`, error);
    return NextResponse.json(
      { error: 'Failed to update user' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/users/[id]
 * Delete a user
 */
export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    // Must await the entire params object in Next.js 15.3.2
    const { id } = await params;
    // Check if user exists
    const existingUser = await User.findById(id);
    if (!existingUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    try {
      // Delete the user
      const affectedRows = await User.delete(id);

      return NextResponse.json({
        message: 'User deleted successfully',
        affectedRows
      });
    } catch (dbError) {
      // Check if it's a foreign key constraint error
      if (dbError instanceof Error &&
          (dbError.message.includes('foreign key constraint fails') ||
           dbError.message.includes('Database query failed'))) {
        return NextResponse.json(
          { error: 'Cannot delete user because they have associated records (payments, reports, etc.)' },
          { status: 400 }
        );
      }
      throw dbError; // Re-throw if it's not a constraint error
    }
  } catch (error) {
    console.error(`Error deleting user:`, error);

    return NextResponse.json(
      { error: 'Failed to delete user' },
      { status: 500 }
    );
  }
}
