'use client';

export default function CollectionExperimentalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className='h-screen w-screen overflow-hidden'>{children}</div>;
}
