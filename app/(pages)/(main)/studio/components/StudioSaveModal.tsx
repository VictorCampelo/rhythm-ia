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
import { Loader2, Star, Upload, X } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

// Função helper para fazer upload direto para R2
async function uploadFileToR2(
  file: File,
  contentType: string
): Promise<string> {
  // Obter URL de upload do R2
  const urlResponse = await fetch('/api/studio/get-upload-url', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ contentType }),
  });

  if (!urlResponse.ok) {
    throw new Error('Failed to get upload URL');
  }

  const urlData = await urlResponse.json();
  const { uploadUrl, publicUrl, headers: uploadHeaders } = urlData.data;

  // Fazer upload do arquivo
  const uploadResponse = await fetch(uploadUrl, {
    method: 'PUT',
    headers: uploadHeaders,
    body: file,
  });

  if (!uploadResponse.ok) {
    throw new Error('Failed to upload file to storage');
  }

  return publicUrl;
}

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
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [genre, setGenre] = useState('');
  const [tags, setTags] = useState('');
  const [difficulty, setDifficulty] = useState<number>(3);
  const [backgroundImage, setBackgroundImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editingMusic && isOpen) {
      setTitle(editingMusic.title || '');
      setArtist(editingMusic.artist || '');
      setGenre(editingMusic.genre || '');
      setDifficulty(editingMusic.difficulty || 3);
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
    if (!title.trim() || !artist.trim() || !genre.trim()) {
      setError('Please fill in all required fields');
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      // Dados completos - R2 pode lidar com arquivos grandes
      const studioData = {
        easy: generationResults.easy?.points || [],
        medium: generationResults.medium?.points || [],
        hard: generationResults.hard?.points || [],
        bpm: generationSettings.bpm || 120,
        duration: generationSettings.duration || 0,
      };

      const jsonString = JSON.stringify(studioData);
      const dataSizeMB = jsonString.length / (1024 * 1024);

      console.log(
        'Studio data size:',
        jsonString.length,
        'characters',
        `(${dataSizeMB.toFixed(2)} MB)`
      );

      const urlResponse = await fetch('/api/studio/get-upload-url', {
        method: 'POST',
      });

      if (!urlResponse.ok) {
        throw new Error('Failed to get upload URL');
      }

      const urlData = await urlResponse.json();
      const { uploadUrl, publicUrl, headers: uploadHeaders } = urlData.data;

      const studioDataBlob = new Blob([jsonString], {
        type: 'application/json',
      });

      console.log(
        'Uploading to R2:',
        (studioDataBlob.size / (1024 * 1024)).toFixed(2),
        'MB'
      );

      const uploadResponse = await fetch(uploadUrl, {
        method: 'PUT',
        headers: uploadHeaders,
        body: studioDataBlob,
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload studio data to storage');
      }

      const studioDataUrl = publicUrl;

      // Upload do arquivo de áudio para R2 (se existir)
      let audioUrl: string | undefined;
      if (audioFile) {
        console.log(
          'Uploading audio file to R2:',
          audioFile.name,
          (audioFile.size / (1024 * 1024)).toFixed(2),
          'MB'
        );
        audioUrl = await uploadFileToR2(audioFile, audioFile.type);
        console.log('Audio uploaded to:', audioUrl);
      }

      // Upload da imagem para R2 (se existir)
      let imageUrl: string | undefined;
      if (backgroundImage) {
        console.log(
          'Uploading image to R2:',
          backgroundImage.name,
          (backgroundImage.size / (1024 * 1024)).toFixed(2),
          'MB'
        );
        imageUrl = await uploadFileToR2(backgroundImage, backgroundImage.type);
        console.log('Image uploaded to:', imageUrl);
      }

      // Agora enviar apenas metadados + URLs para a API

      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('artist', artist.trim());
      formData.append('genre', genre.trim());
      formData.append('difficulty', difficulty.toString());
      if (tags.trim()) {
        formData.append('tags', tags.trim());
      }
      formData.append('studioDataUrl', studioDataUrl);

      if (audioUrl) {
        formData.append('audioUrl', audioUrl);
      }

      if (imageUrl) {
        formData.append('imageUrl', imageUrl);
      }

      if (editingMusic) {
        formData.append('songId', editingMusic.songId);
      }
      formData.append('isUpdate', editingMusic ? 'true' : 'false');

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

      // Navigate to the collection tab after successful save
      router.push('/songs?tab=collection');
      router.refresh(); // Refresh to ensure the collection shows the newly added item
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
    setDifficulty(3);
    setTags('');
    setBackgroundImage(null);
    setImagePreview(null);
    setError(null);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='sm:max-w-[500px] bg-slate-900 border-slate-800 text-white'>
        <DialogHeader>
          <DialogTitle className='text-xl font-black uppercase tracking-widest bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent'>
            {t('saveModal.title', 'studio')}
          </DialogTitle>
          <DialogDescription className='text-slate-400'>
            {t('saveModal.description', 'studio')}
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-4 py-4'>
          <div className='grid grid-cols-2 gap-4'>
            <div className='space-y-2'>
              <Label
                htmlFor='title'
                className='text-[10px] text-slate-500 uppercase font-black tracking-tighter'
              >
                {t('saveModal.titleLabel', 'studio')} *
              </Label>
              <Input
                id='title'
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder={t('saveModal.titlePlaceholder', 'studio')}
                className='bg-slate-950/50 border-slate-800 focus:border-indigo-500/50 transition-colors'
              />
            </div>

            <div className='space-y-2'>
              <Label
                htmlFor='artist'
                className='text-[10px] text-slate-500 uppercase font-black tracking-tighter'
              >
                {t('saveModal.artistLabel', 'studio')} *
              </Label>
              <Input
                id='artist'
                value={artist}
                onChange={e => setArtist(e.target.value)}
                placeholder={t('saveModal.artistPlaceholder', 'studio')}
                className='bg-slate-950/50 border-slate-800 focus:border-indigo-500/50 transition-colors'
              />
            </div>
          </div>

          <div className='grid grid-cols-2 gap-4'>
            <div className='space-y-2'>
              <Label
                htmlFor='genre'
                className='text-[10px] text-slate-500 uppercase font-black tracking-tighter'
              >
                {t('saveModal.genreLabel', 'studio')} *
              </Label>
              <Input
                id='genre'
                value={genre}
                onChange={e => setGenre(e.target.value)}
                placeholder={t('saveModal.genrePlaceholder', 'studio')}
                className='bg-slate-950/50 border-slate-800 focus:border-indigo-500/50 transition-colors'
              />
            </div>

            <div className='space-y-2'>
              <Label
                htmlFor='difficulty'
                className='text-[10px] text-slate-500 uppercase font-black tracking-tighter flex items-center gap-1'
              >
                <Star className='w-3 h-3' />
                {t('saveModal.difficultyLabel', 'studio')} *
              </Label>
              <select
                id='difficulty'
                value={difficulty}
                onChange={e => setDifficulty(Number(e.target.value))}
                className='w-full px-3 py-2 bg-slate-950/50 border border-slate-800 rounded-md focus:border-indigo-500/50 focus:outline-none transition-colors text-white text-sm'
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(level => (
                  <option key={level} value={level} className='bg-slate-900'>
                    Level {level}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className='space-y-2'>
            <Label
              htmlFor='backgroundImage'
              className='text-[10px] text-slate-500 uppercase font-black tracking-tighter'
            >
              {t('saveModal.backgroundLabel', 'studio')}
            </Label>
            {imagePreview ? (
              <div className='relative w-full h-32 rounded-xl overflow-hidden border border-slate-800 group'>
                <Image
                  src={imagePreview}
                  alt='Background preview'
                  fill
                  className='object-cover transition-transform duration-500 group-hover:scale-110'
                />
                <div className='absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center'>
                  <Button
                    size='icon'
                    variant='destructive'
                    className='h-8 w-8 rounded-full'
                    onClick={removeImage}
                  >
                    <X className='w-4 h-4' />
                  </Button>
                </div>
              </div>
            ) : (
              <label
                htmlFor='backgroundImage'
                className='flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-800 rounded-xl cursor-pointer hover:bg-slate-800/30 hover:border-indigo-500/50 transition-all group'
              >
                <Upload className='w-6 h-6 mb-2 text-slate-600 group-hover:text-indigo-400 transition-colors' />
                <span className='text-[10px] font-bold text-slate-500 group-hover:text-slate-400 uppercase tracking-widest'>
                  {t('saveModal.uploadImage', 'studio')}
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

          <div className='bg-indigo-500/5 border border-indigo-500/20 rounded-xl p-3'>
            <p className='text-[10px] text-indigo-300 leading-relaxed italic'>
              {t('saveModal.publicationInfo', 'studio')}
            </p>
          </div>

          {error && (
            <div className='text-[10px] font-bold uppercase tracking-widest text-red-400 bg-red-500/10 p-3 rounded-xl border border-red-500/20'>
              {error}
            </div>
          )}
        </div>

        <DialogFooter className='gap-2'>
          <Button
            variant='ghost'
            onClick={onClose}
            disabled={isSaving}
            className='text-slate-400 hover:text-white hover:bg-slate-800'
          >
            {t('saveModal.cancel', 'studio')}
          </Button>
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className='bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white border-0 shadow-lg shadow-indigo-500/20'
          >
            {isSaving ? (
              <>
                <Loader2 className='w-4 h-4 mr-2 animate-spin' />
                {t('saveModal.saving', 'studio')}
              </>
            ) : (
              t('saveModal.save', 'studio')
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
