'use client';

export default function CommunityExperimentalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className='h-screen w-screen overflow-hidden'>{children}</div>;
}
