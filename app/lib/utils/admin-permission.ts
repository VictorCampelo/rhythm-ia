import { getAdminUsersCollection } from '@/lib/database/collections';

export async function checkAdminPermission(email: string) {
  try {
    const adminUsersCollection = await getAdminUsersCollection();
    const user = await adminUsersCollection.findOne({
      email,
      role: 'admin',
    });

    return !!user;
  } catch (error) {
    console.error('Error checking admin permission:', error);
    return false;
  }
}
