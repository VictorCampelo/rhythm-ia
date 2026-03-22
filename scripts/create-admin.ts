import { connectToDatabase } from '../app/lib/database/connection';
import { getAdminUsersCollection } from '../app/lib/database/collections';

async function createAdminUser(
  email: string,
  name: string,
  role: 'admin' | 'moderator' | 'curator' = 'admin'
) {
  try {
    console.log('Connecting to database...');
    const { db } = await connectToDatabase();

    const adminUsersCollection = await getAdminUsersCollection();

    // Check if user already exists in admin collection
    const existingAdmin = await adminUsersCollection.findOne({ email });

    if (existingAdmin) {
      console.log(`Admin user with email ${email} already exists.`);
      return;
    }

    // Check if user exists in the main users collection (they must have signed in first)
    const userExists = await db.collection('users').findOne({ email });
    if (!userExists) {
      console.log(
        `User with email ${email} does not exist in the main users collection.`
      );
      console.log(
        'Please have the user sign in first via OAuth before making them an admin.'
      );
      return;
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

    console.log(`Admin user created successfully!`);
    console.log(`ID: ${result.insertedId}`);
    console.log(`Email: ${email}`);
    console.log(`Name: ${name}`);
    console.log(`Role: ${role}`);
  } catch (error) {
    console.error('Error creating admin user:', error);
  }
}

// Get email and name from command line arguments
const email = process.argv[2];
const name = process.argv[3];
const role = (process.argv[4] as 'admin' | 'moderator' | 'curator') || 'admin';

if (!email || !name) {
  console.log('Usage: yarn tsx create-admin.ts <email> <name> [role]');
  console.log(
    'Role can be "admin", "moderator", or "curator". Defaults to "admin"'
  );
  process.exit(1);
}

// Run the function
createAdminUser(email, name, role).then(() => {
  console.log('Admin creation process completed.');
  process.exit(0);
});
