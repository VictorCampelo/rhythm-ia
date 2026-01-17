'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useIntl } from '@/providers/IntlProvider';
import { Loader2, Upload, X } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState } from 'react';

interface StudioSaveModalProps {
  isOpen: boolean;
  onClose: () => void;
  generationResults: {
    easy: {
      points: any[];
      groups: any[][];
      settings: any;
    } | null;
    medium: {
      points: any[];
      groups: any[][];
      settings: any;
    } | null;
    hard: {
      points: any[];
      groups: any[][];
      settings: any;
    } | null;
  };
  generationSettings: {
    bpm?: number;
    duration?: number;
    [key: string]: any;
  };
  audioFile: File | null;
  editingMusic?: any;
  onSaveSuccess: (musicId: string) => void;
}

export default function StudioSaveModal({
  isOpen,
  onClose,
  generationResults,
  generationSettings,
  audioFile,
  editingMusic,
  onSaveSuccess,
}: StudioSaveModalProps) {
  const { t } = useIntl();
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [genre, setGenre] = useState('');
  const [tags, setTags] = useState('');
  const [backgroundImage, setBackgroundImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editingMusic && isOpen) {
      setTitle(editingMusic.title || '');
      setArtist(editingMusic.artist || '');
      setGenre(editingMusic.genre || '');
      setTags(editingMusic.tags?.join(', ') || '');
      if (editingMusic.imageUrl) {
        setImagePreview(editingMusic.imageUrl);
      }
    }
  }, [editingMusic, isOpen]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setError('Image must be less than 10MB');
        return;
      }
      setBackgroundImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setError(null);
    }
  };

  const removeImage = () => {
    setBackgroundImage(null);
    setImagePreview(null);
  };

  const handleSave = async () => {
    if (!title || !artist || !genre) {
      setError('Please fill in all required fields');
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const compactData = {
        easy: generationResults.easy?.points || [],
        medium: generationResults.medium?.points || [],
        hard: generationResults.hard?.points || [],
        bpm: generationSettings.bpm || 120,
        duration: generationSettings.duration || 0,
      };

      const urlResponse = await fetch('/api/studio/get-upload-url', {
        method: 'POST',
      });

      if (!urlResponse.ok) {
        throw new Error('Failed to get upload URL');
      }

      const urlData = await urlResponse.json();
      const { uploadUrl, publicUrl, headers: uploadHeaders } = urlData.data;

      const studioDataBlob = new Blob([JSON.stringify(compactData)], {
        type: 'application/json',
      });

      const uploadResponse = await fetch(uploadUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(uploadHeaders || {}),
        },
        body: studioDataBlob,
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload studio data to storage');
      }

      const studioDataUrl = publicUrl;

      const formData = new FormData();
      formData.append('title', title);
      formData.append('artist', artist);
      formData.append('genre', genre);
      formData.append('tags', tags);
      formData.append('studioDataUrl', studioDataUrl);

      if (editingMusic) {
        formData.append('songId', editingMusic.songId);
        formData.append('isUpdate', 'true');
      }

      if (backgroundImage) {
        formData.append('backgroundImage', backgroundImage);
      }

      if (audioFile) {
        formData.append('audioFile', audioFile);
      }

      const response = await fetch('/api/studio/save', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'Failed to save music');
      }

      onSaveSuccess(data.data.musicId || data.data.songId);
      onClose();
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save music');
    } finally {
      setIsSaving(false);
    }
  };

  const resetForm = () => {
    setTitle('');
    setArtist('');
    setGenre('');
    setTags('');
    setBackgroundImage(null);
    setImagePreview(null);
    setError(null);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='sm:max-w-[500px]'>
        <DialogHeader>
          <DialogTitle>{t('studio.saveModal.title', 'studio')}</DialogTitle>
          <DialogDescription>
            {t('studio.saveModal.description', 'studio')}
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-4 py-4'>
          <div className='space-y-2'>
            <Label htmlFor='title'>
              {t('studio.saveModal.titleLabel', 'studio')} *
            </Label>
            <Input
              id='title'
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder={t('studio.saveModal.titlePlaceholder', 'studio')}
            />
          </div>

          <div className='space-y-2'>
            <Label htmlFor='artist'>
              {t('studio.saveModal.artistLabel', 'studio')} *
            </Label>
            <Input
              id='artist'
              value={artist}
              onChange={e => setArtist(e.target.value)}
              placeholder={t('studio.saveModal.artistPlaceholder', 'studio')}
            />
          </div>

          <div className='space-y-2'>
            <Label htmlFor='genre'>
              {t('studio.saveModal.genreLabel', 'studio')} *
            </Label>
            <Input
              id='genre'
              value={genre}
              onChange={e => setGenre(e.target.value)}
              placeholder={t('studio.saveModal.genrePlaceholder', 'studio')}
            />
          </div>

          <div className='space-y-2'>
            <Label htmlFor='tags'>
              {t('studio.saveModal.tagsLabel', 'studio')}
            </Label>
            <Input
              id='tags'
              value={tags}
              onChange={e => setTags(e.target.value)}
              placeholder={t('studio.saveModal.tagsPlaceholder', 'studio')}
            />
          </div>

          <div className='space-y-2'>
            <Label htmlFor='backgroundImage'>
              {t('studio.saveModal.backgroundLabel', 'studio')}
            </Label>
            {imagePreview ? (
              <div className='relative w-full h-40 rounded-lg overflow-hidden border border-border'>
                <Image
                  src={imagePreview}
                  alt='Background preview'
                  fill
                  className='object-cover'
                />
                <Button
                  size='icon'
                  variant='destructive'
                  className='absolute top-2 right-2'
                  onClick={removeImage}
                >
                  <X className='w-4 h-4' />
                </Button>
              </div>
            ) : (
              <label
                htmlFor='backgroundImage'
                className='flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-lg cursor-pointer hover:bg-accent/50 transition-colors'
              >
                <Upload className='w-8 h-8 mb-2 text-muted-foreground' />
                <span className='text-sm text-muted-foreground'>
                  {t('studio.saveModal.uploadImage', 'studio')}
                </span>
                <input
                  id='backgroundImage'
                  type='file'
                  accept='image/jpeg,image/png,image/webp'
                  className='hidden'
                  onChange={handleImageChange}
                />
              </label>
            )}
          </div>

          <div className='bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-md p-3'>
            <p className='text-sm text-blue-900 dark:text-blue-100'>
              {t('studio.saveModal.publicationInfo', 'studio')}
            </p>
          </div>

          {error && (
            <div className='text-sm text-destructive bg-destructive/10 p-3 rounded-md'>
              {error}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant='outline' onClick={onClose} disabled={isSaving}>
            {t('studio.saveModal.cancel', 'studio')}
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 className='w-4 h-4 mr-2 animate-spin' />
                {t('studio.saveModal.saving', 'studio')}
              </>
            ) : (
              t('studio.saveModal.save', 'studio')
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
