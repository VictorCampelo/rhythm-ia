import { UserProfileClient } from './client';

export default async function UserProfilePage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = await params;
  const decodedUserId = decodeURIComponent(userId);

  return (
    <div className='min-h-screen bg-gradient-to-br from-slate-900 to-gray-900 text-white'>
      <UserProfileClient userId={decodedUserId} />
    </div>
  );
}
