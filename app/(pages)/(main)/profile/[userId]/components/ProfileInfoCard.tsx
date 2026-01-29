'use client';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User } from '@/lib/types/collections';

export function ProfileInfoCard({ user }: { user: User }) {
  return (
    <div className='flex flex-col items-center mb-6 sm:mb-8'>
      <Avatar className='w-32 h-32 text-6xl'>
        <AvatarImage src={user.image ?? undefined} />
        <AvatarFallback>{user.name?.[0]}</AvatarFallback>
      </Avatar>
      <h1 className='text-3xl font-bold mt-4'>{user.name}</h1>
    </div>
  );
}
