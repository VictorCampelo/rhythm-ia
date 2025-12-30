import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CommunityResultsContent } from './components/CommunityResultsContent';
import { CommunityResultsLoading } from './components/CommunityResultsLoading';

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
