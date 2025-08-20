import { Suspense } from 'react';
import type { Metadata } from 'next';
import { CommunityResultsContent, CommunityResultsLoading } from './client';

export const metadata: Metadata = {
  title: 'Community Results | Rhyffy',
  description: 'See the latest results and records from the Rhyffy community.',
};

export default function CommunityResultsPage() {
  return (
    <Suspense fallback={<CommunityResultsLoading />}>
      <CommunityResultsContent />
    </Suspense>
  );
}
