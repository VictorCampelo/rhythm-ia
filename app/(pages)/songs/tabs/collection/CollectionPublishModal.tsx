'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { Send } from 'lucide-react';
import { PublicationRequestForm } from '../../components/PublicationRequestForm';
import { SavedMusic } from '../CollectionTab';

export function PublishModal({
  isPublicationFormOpen,
  setIsPublicationFormOpen,
  selectedMusicForPublication,
  setSelectedMusicForPublication,
  handlePublicationSuccess,
}: {
  isPublicationFormOpen: boolean;
  setIsPublicationFormOpen: (open: boolean) => void;
  selectedMusicForPublication: SavedMusic | null;
  setSelectedMusicForPublication: (music: SavedMusic | null) => void;
  handlePublicationSuccess: () => void;
}) {
  return (
    <Dialog
      open={isPublicationFormOpen}
      onOpenChange={open => {
        setIsPublicationFormOpen(open);
        if (!open) setSelectedMusicForPublication(null);
      }}
    >
      <DialogContent className='max-w-2xl'>
        <DialogTitle className='text-2xl font-bold mb-2 flex items-center gap-2'>
          <Send className='w-5 h-5' />
          Publication Request
        </DialogTitle>
        <DialogDescription className='text-slate-500 mb-4'>
          Provide details to publish your song to the community gallery.
        </DialogDescription>
        {selectedMusicForPublication && (
          <PublicationRequestForm
            isOpen={isPublicationFormOpen}
            onClose={() => setIsPublicationFormOpen(false)}
            musicId={selectedMusicForPublication.songId}
            musicTitle={selectedMusicForPublication.title}
            onSuccess={handlePublicationSuccess}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
