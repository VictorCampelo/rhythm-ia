'use client';
export function UserNotFound(props: {
  t: (key: string, defaultValue?: string) => string;
}) {
  return (
    <div className='container mx-auto px-4 py-8 max-w-4xl'>
      <div className='text-center'>
        <h1 className='text-3xl font-bold mb-4'>
          {props.t('title', 'points')}
        </h1>
        <p className='text-muted-foreground'>
          {props.t('loginRequired', 'points')}
        </p>
      </div>
    </div>
  );
}
