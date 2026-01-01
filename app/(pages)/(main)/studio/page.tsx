import { Suspense } from 'react';
import StudioClient from './client';

export default function StudioPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <StudioClient />
    </Suspense>
  );
}
