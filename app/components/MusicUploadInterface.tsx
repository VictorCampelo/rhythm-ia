'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useSession } from 'next-auth/react';
import { useState, useRef } from 'react';
import { useIntl } from '@/providers/IntlProvider';
import {
  Upload,
  Music,
  CheckCircle,
  AlertCircle,
  Clock,
  FileAudio,
  Info,
} from 'lucide-react';
import { toast } from 'sonner';

interface UploadLimits {
  currentMonthUploads: number;
  maxUploads: number;
  remaining: number;
}

interface UserUpload {
  uploadId: string;
  title: string;
  artist: string;
  genre: string;
  status: string;
  uploadedAt: string;
  isProcessed: boolean;
  isPlayable: boolean;
  fileSize: number;
  fileName: string;
}

export function MusicUploadInterface() {
  const { data: session } = useSession();
  const { t } = useIntl();
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const [uploads, setUploads] = useState<UserUpload[]>([]);
  const [limits, setLimits] = useState<UploadLimits | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    title: '',
    artist: '',
    genre: '',
    tags: '',
    isPublic: true,
    description: '',
  });

  const genres = [
    'electronic',
    'synthwave',
    'dubstep',
    'ambient',
    'bass',
    'trance',
    'house',
    'techno',
    'drum_and_bass',
    'chiptune',
    'rock',
    'pop',
    'jazz',
    'classical',
    'hip_hop',
    'other',
  ];

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      handleFileUpload(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const handleFileUpload = async (file: File) => {
    if (!session?.user?.email) {
      toast.error(t('musicUpload.pleaseSignIn', 'musicUpload'));
      return;
    }

    // Validate file
    const maxSize = 25 * 1024 * 1024; // 25MB
    const allowedTypes = [
      'audio/mpeg',
      'audio/wav',
      'audio/ogg',
      'audio/m4a',
      'audio/webm',
    ];

    if (file.size > maxSize) {
      toast.error(t('musicUpload.fileTooLarge', 'musicUpload'));
      return;
    }

    if (!allowedTypes.includes(file.type)) {
      toast.error(t('musicUpload.invalidFileType', 'musicUpload'));
      return;
    }

    // Check if form is complete
    if (!formData.title || !formData.artist || !formData.genre) {
      toast.error(t('musicUpload.fillRequiredFields', 'musicUpload'));
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      const uploadFormData = new FormData();
      uploadFormData.append('audioFile', file);
      uploadFormData.append('title', formData.title);
      uploadFormData.append('artist', formData.artist);
      uploadFormData.append('genre', formData.genre);
      uploadFormData.append('tags', formData.tags);
      uploadFormData.append('isPublic', formData.isPublic.toString());

      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90));
      }, 200);

      const response = await fetch('/api/music/upload', {
        method: 'POST',
        body: uploadFormData,
      });

      clearInterval(progressInterval);
      setUploadProgress(100);

      if (response.ok) {
        await response.json();
        toast.success(t('musicUpload.uploadSuccess', 'musicUpload'));

        // Reset form
        setFormData({
          title: '',
          artist: '',
          genre: '',
          tags: '',
          isPublic: true,
          description: '',
        });

        // Refresh uploads list
        fetchUploads();
      } else {
        const error = await response.json();
        toast.error(
          error.error || t('musicUpload.uploadFailed', 'musicUpload')
        );
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(t('musicUpload.uploadError', 'musicUpload'));
    } finally {
      setUploading(false);
      setUploadProgress(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const fetchUploads = async () => {
    try {
      const response = await fetch('/api/music/upload');
      if (response.ok) {
        const data = await response.json();
        setUploads(data.uploads);
        setLimits(data.limits);
      }
    } catch (error) {
      console.error('Error fetching uploads:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'processing':
        return (
          <Badge variant='outline' className='text-blue-400'>
            <Clock className='w-3 h-3 mr-1' />
            {t('musicUpload.status.processing', 'musicUpload')}
          </Badge>
        );
      case 'completed':
        return (
          <Badge className='bg-green-500/20 text-green-400'>
            <CheckCircle className='w-3 h-3 mr-1' />
            {t('musicUpload.status.ready', 'musicUpload')}
          </Badge>
        );
      case 'failed':
        return (
          <Badge variant='destructive'>
            <AlertCircle className='w-3 h-3 mr-1' />
            {t('musicUpload.status.failed', 'musicUpload')}
          </Badge>
        );
      default:
        return <Badge variant='secondary'>{status}</Badge>;
    }
  };

  const formatFileSize = (bytes: number) => {
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(1)} MB`;
  };

  return (
    <div className='space-y-6'>
      {/* Upload Limits Info */}
      {limits && (
        <Card>
          <CardContent className='p-4'>
            <div className='flex items-center justify-between'>
              <div>
                <h4 className='font-medium'>
                  {t('musicUpload.uploadLimits', 'musicUpload')}
                </h4>
                <p className='text-sm text-muted-foreground'>
                  {limits.currentMonthUploads} / {limits.maxUploads}{' '}
                  {t('musicUpload.uploadsUsedThisMonth', 'musicUpload')}
                </p>
              </div>
              <div className='text-right'>
                <span className='text-2xl font-bold text-green-400'>
                  {limits.remaining}
                </span>
                <p className='text-sm text-muted-foreground'>
                  {t('musicUpload.remaining', 'musicUpload')}
                </p>
              </div>
            </div>
            <Progress
              value={(limits.currentMonthUploads / limits.maxUploads) * 100}
              className='mt-3'
            />
          </CardContent>
        </Card>
      )}

      {/* Upload Form */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center'>
            <Upload className='w-5 h-5 mr-2' />
            {t('musicUpload.uploadMusic', 'musicUpload')}
          </CardTitle>
        </CardHeader>
        <CardContent className='space-y-4'>
          {/* Form Fields */}
          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <div>
              <Label htmlFor='title'>
                {t('musicUpload.title', 'musicUpload')}
              </Label>
              <Input
                id='title'
                value={formData.title}
                onChange={e =>
                  setFormData(prev => ({ ...prev, title: e.target.value }))
                }
                placeholder={t('musicUpload.songTitle', 'musicUpload')}
                disabled={uploading}
              />
            </div>
            <div>
              <Label htmlFor='artist'>
                {t('musicUpload.artist', 'musicUpload')}
              </Label>
              <Input
                id='artist'
                value={formData.artist}
                onChange={e =>
                  setFormData(prev => ({ ...prev, artist: e.target.value }))
                }
                placeholder={t('musicUpload.artistName', 'musicUpload')}
                disabled={uploading}
              />
            </div>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <div>
              <Label htmlFor='genre'>
                {t('musicUpload.genre', 'musicUpload')}
              </Label>
              <Select
                value={formData.genre}
                onValueChange={value =>
                  setFormData(prev => ({ ...prev, genre: value }))
                }
                disabled={uploading}
              >
                <SelectTrigger>
                  <SelectValue
                    placeholder={t('musicUpload.selectGenre', 'musicUpload')}
                  />
                </SelectTrigger>
                <SelectContent>
                  {genres.map(genre => (
                    <SelectItem key={genre} value={genre}>
                      {t(`musicUpload.genres.${genre}`, 'musicUpload')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor='tags'>
                {t('musicUpload.tags', 'musicUpload')}
              </Label>
              <Input
                id='tags'
                value={formData.tags}
                onChange={e =>
                  setFormData(prev => ({ ...prev, tags: e.target.value }))
                }
                placeholder={t('musicUpload.tagsPlaceholder', 'musicUpload')}
                disabled={uploading}
              />
            </div>
          </div>

          <div className='flex items-center space-x-2'>
            <Switch
              id='isPublic'
              checked={formData.isPublic}
              onCheckedChange={checked =>
                setFormData(prev => ({ ...prev, isPublic: checked }))
              }
              disabled={uploading}
            />
            <Label htmlFor='isPublic'>
              {t('musicUpload.makePublic', 'musicUpload')}
            </Label>
          </div>

          {/* File Upload Area */}
          <div
            className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              dragActive
                ? 'border-primary bg-primary/5'
                : 'border-muted-foreground/25 hover:border-muted-foreground/50'
            } ${uploading ? 'opacity-50 pointer-events-none' : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <input
              ref={fileInputRef}
              type='file'
              accept='audio/*'
              onChange={handleFileSelect}
              className='absolute inset-0 w-full h-full opacity-0 cursor-pointer'
              disabled={uploading}
            />

            <div className='space-y-4'>
              <FileAudio className='w-16 h-16 mx-auto text-muted-foreground' />
              <div>
                <p className='text-lg font-medium'>
                  {dragActive
                    ? t('musicUpload.dropAudioHere', 'musicUpload')
                    : t('musicUpload.dragDropAudio', 'musicUpload')}
                </p>
                <p className='text-sm text-muted-foreground'>
                  {t('musicUpload.orClickToBrowse', 'musicUpload')}
                </p>
              </div>

              {!uploading && (
                <Button variant='outline' className='mt-4'>
                  <Upload className='w-4 h-4 mr-2' />
                  {t('musicUpload.chooseFile', 'musicUpload')}
                </Button>
              )}
            </div>

            {uploading && (
              <div className='absolute inset-0 flex items-center justify-center bg-background/80 rounded-lg'>
                <div className='text-center space-y-3'>
                  <Progress value={uploadProgress} className='w-64' />
                  <p className='text-sm font-medium'>
                    {t('musicUpload.uploading', 'musicUpload')} {uploadProgress}
                    %
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className='flex items-start space-x-2 p-4 bg-blue-500/10 rounded-lg'>
            <Info className='w-5 h-5 text-blue-400 mt-0.5' />
            <div className='text-sm'>
              <p className='font-medium text-blue-400'>
                {t('musicUpload.uploadGuidelines', 'musicUpload')}
              </p>
              <ul className='mt-1 space-y-1 text-blue-300/80'>
                <li>{t('musicUpload.guideline1', 'musicUpload')}</li>
                <li>{t('musicUpload.guideline2', 'musicUpload')}</li>
                <li>{t('musicUpload.guideline3', 'musicUpload')}</li>
                <li>{t('musicUpload.guideline4', 'musicUpload')}</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Uploads List */}
      {uploads.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center'>
              <Music className='w-5 h-5 mr-2' />
              {t('musicUpload.yourUploads', 'musicUpload')} ({uploads.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='space-y-3'>
              {uploads.map(upload => (
                <div
                  key={upload.uploadId}
                  className='flex items-center justify-between p-3 border rounded-lg'
                >
                  <div className='flex-1'>
                    <h4 className='font-medium'>{upload.title}</h4>
                    <p className='text-sm text-muted-foreground'>
                      {t('musicUpload.by', 'musicUpload')} {upload.artist}
                    </p>
                    <div className='flex items-center space-x-3 mt-1'>
                      <span className='text-xs text-muted-foreground capitalize'>
                        {upload.genre}
                      </span>
                      <span className='text-xs text-muted-foreground'>
                        {formatFileSize(upload.fileSize)}
                      </span>
                      <span className='text-xs text-muted-foreground'>
                        {new Date(upload.uploadedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <div className='text-right'>
                    {getStatusBadge(upload.status)}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
