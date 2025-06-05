import { NextRequest, NextResponse } from 'next/server';
import { userService, passwordService } from '@/lib/services';

/**
 * GET /api/users
 * Get all users or filter by query parameters
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const email = searchParams.get('email');
    const country = searchParams.get('country');

    let users;

    if (email) {
      const user = await userService.findByEmail(email);
      users = user ? [user] : [];
    } else if (country) {
      users = await userService.findByCountry(country);
    } else {
      users = await userService.findAll();
    }

    return NextResponse.json({
      users,
      count: users.length
    });
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('Error fetching users:', error);
    }
    return NextResponse.json(
      { error: 'Failed to fetch users' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/users
 * Create a new user or get existing user by email
 */
export async function POST(request: NextRequest) {
  try {
    const data = await request.json();

    // Validate required fields
    if (!data.email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await userService.findByEmail(data.email);

    if (existingUser) {
      // Update existing user if needed
      if (
        (data.firstName && data.firstName !== existingUser.firstName) ||
        (data.lastName && data.lastName !== existingUser.lastName) ||
        (data.phone && data.phone !== existingUser.phone) ||
        (data.country && data.country !== existingUser.country)
      ) {
        const updateData = {
          firstName: data.firstName || existingUser.firstName,
          lastName: data.lastName || existingUser.lastName,
          phone: data.phone || existingUser.phone,
          country: data.country || existingUser.country,
        };

        await userService.update(existingUser.id, updateData);
      }

      return NextResponse.json({
        message: 'User found',
        userId: existingUser.id,
        isNewUser: false
      });
    }

    // Create new user with a secure random password
    const randomPassword = passwordService.generateRandomPassword();
    const userData = {
      email: data.email,
      firstName: data.firstName || '',
      lastName: data.lastName || '',
      phone: data.phone || '',
      country: data.country || '',
      password: randomPassword, // Will be hashed in the userService.create method
      isAdmin: data.isAdmin === true // Only set to true if explicitly specified
    };

    const newUser = await userService.create(userData);

    return NextResponse.json(
      {
        message: 'User created successfully',
        userId: newUser.id,
        isNewUser: true
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating user:', error);
    return NextResponse.json(
      { error: 'Failed to create user' },
      { status: 500 }
    );
  }
}
