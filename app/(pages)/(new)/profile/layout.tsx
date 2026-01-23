'use client';

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className='h-screen w-screen overflow-hidden'>{children}</div>;
}
