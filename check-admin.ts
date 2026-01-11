import { getAdminUsersCollection } from './app/lib/database/collections';

async function checkAdminStatus(email: string) {
  try {
    console.log('Checking admin status for:', email);
    const adminUsersCollection = await getAdminUsersCollection();

    const adminUser = await adminUsersCollection.findOne({ email });

    if (adminUser) {
      console.log('Admin user found:');
      console.log('- Email:', adminUser.email);
      console.log('- Name:', adminUser.name);
      console.log('- Role:', adminUser.role);
      console.log('- Active:', adminUser.isActive);
      console.log('- Created at:', adminUser.createdAt);
    } else {
      console.log('No admin user found with email:', email);
      console.log('Available admin users:');
      const allAdmins = await adminUsersCollection.find({}).toArray();
      allAdmins.forEach((admin, index) => {
        console.log(
          `${index + 1}. ${admin.email} - ${admin.role} - Active: ${admin.isActive}`
        );
      });
    }
  } catch (error) {
    console.error('Error checking admin status:', error);
  }
}

// Run the function
const email = process.argv[2] || 'toptoolshunter@gmail.com';
checkAdminStatus(email).then(() => {
  console.log('Admin status check completed.');
  process.exit(0);
});
