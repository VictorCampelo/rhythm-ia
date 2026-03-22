import { getAdminUsersCollection } from '@/lib/database/collections';
import { connectToDatabase } from '@/lib/database/connection';
import { withSeedAuth, withSecurity } from '@/lib/utils/api-utils';
import { NextRequest, NextResponse } from 'next/server';

export const POST = withSecurity(
  withSeedAuth(async (request: NextRequest) => {
    try {
      const body = await request.json().catch(() => ({}));
      const email = body.email || 'toptoolshunter@gmail.com';
      const name = body.name || 'campelo';
      const role = body.role || 'admin';

      console.log('Creating admin user...');
      const { db } = await connectToDatabase();

      const adminUsersCollection = await getAdminUsersCollection();

      // Check if user already exists in admin collection
      const existingAdmin = await adminUsersCollection.findOne({ email });

      if (existingAdmin) {
        console.log(`❌ Admin user with email ${email} already exists.`);
        return NextResponse.json(
          {
            success: false,
            error: `Admin user with email ${email} already exists.`,
          },
          { status: 400 }
        );
      }

      // Check if user exists in the main users collection (they must have signed in first)
      const userExists = await db.collection('users').findOne({ email });
      if (!userExists) {
        console.log(
          `❌ User with email ${email} does not exist in the main users collection.`
        );
        return NextResponse.json(
          {
            success: false,
            error: `User with email ${email} does not exist. Please sign in first via OAuth.`,
          },
          { status: 404 }
        );
      }

      // Create the admin user
      const adminUser = {
        email,
        name,
        role,
        permissions: [],
        createdAt: new Date(),
        updatedAt: new Date(),
        isActive: true,
        createdBy: 'system',
      };

      const result = await adminUsersCollection.insertOne(adminUser);

      console.log(`✅ Admin user created successfully!`);
      console.log(`ID: ${result.insertedId}`);
      console.log(`Email: ${email}`);
      console.log(`Name: ${name}`);
      console.log(`Role: ${role}`);

      return NextResponse.json({
        success: true,
        message: 'Admin user created successfully!',
        data: {
          id: result.insertedId,
          email,
          name,
          role,
        },
      });
    } catch (error) {
      console.error('❌ Error creating admin user:', error);
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to create admin user',
        },
        { status: 500 }
      );
    }
  })
);
