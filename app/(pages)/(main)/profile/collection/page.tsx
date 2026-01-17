import { redirect } from 'next/navigation';

export default function LegacyCollectionPageRedirect() {
  redirect('/songs');
}
