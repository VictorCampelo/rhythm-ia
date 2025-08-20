import { UserProfileClient } from './client';

interface UserProfilePageProps {
  params: {
    userId: string;
  };
}

export default function UserProfilePage({ params }: UserProfilePageProps) {
  const userId = decodeURIComponent(params.userId);

  return (
    <div className='min-h-screen bg-gradient-to-br from-slate-900 to-gray-900 text-white'>
      <UserProfileClient userId={userId} />
    </div>
  );
}
