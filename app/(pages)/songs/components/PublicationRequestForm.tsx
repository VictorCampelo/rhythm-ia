'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useIntl } from '@/providers/IntlProvider';
import { AlertCircle, Loader2 } from 'lucide-react';
import { useCallback, useState } from 'react';

interface PublicationRequestFormProps {
  isOpen: boolean;
  onClose: () => void;
  musicId: string;
  musicTitle: string;
  onSuccess?: (requestId: string) => void;
}

export function PublicationRequestForm({
  isOpen,
  onClose,
  musicId,
  musicTitle,
  onSuccess,
}: PublicationRequestFormProps) {
  const { t } = useIntl();
  const [description, setDescription] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [pointPrice, setPointPrice] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [requestId, setRequestId] = useState<string | null>(null);

  const descriptionLength = description.length;
  const additionalInfoLength = additionalInfo.length;
  const maxDescriptionLength = 500;
  const maxAdditionalInfoLength = 300;

  const isFormValid =
    description.length >= 10 &&
    description.length <= maxDescriptionLength &&
    additionalInfoLength <= maxAdditionalInfoLength &&
    pointPrice >= 0 &&
    pointPrice <= 100;

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (!isFormValid) {
        setError(t('publication.form.errors.formInvalid', 'songs'));
        return;
      }

      setIsSubmitting(true);
      setError(null);

      try {
        const response = await fetch(
          '/api/community-gallery/request-publication',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              musicId,
              description,
              additionalInfo,
              requestedPointPrice: pointPrice,
            }),
          }
        );

        const data = await response.json();

        if (!response.ok) {
          setError(
            data.error?.message ||
              t('publication.form.errors.submitFailed', 'songs')
          );
          return;
        }

        setSuccess(true);
        setRequestId(data.data?.requestId || null);

        // Reset form
        setDescription('');
        setAdditionalInfo('');
        setPointPrice(0);

        // Call success callback
        if (onSuccess && data.data?.requestId) {
          onSuccess(data.data.requestId);
        }

        // Close dialog after 2 seconds
        setTimeout(() => {
          handleClose();
        }, 2000);
      } catch (err) {
        setError(t('publication.form.errors.generic', 'songs'));
        console.error('Publication request error:', err);
      } finally {
        setIsSubmitting(false);
      }
    },
    [isFormValid, musicId, description, additionalInfo, pointPrice, onSuccess]
  );

  const handleClose = useCallback(() => {
    setDescription('');
    setAdditionalInfo('');
    setPointPrice(0);
    setError(null);
    setSuccess(false);
    setRequestId(null);
    onClose();
  }, [onClose]);

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>{t('publication.form.title', 'songs')}</DialogTitle>
          <DialogDescription>
            {t('publication.form.description', 'songs', { musicTitle })}
          </DialogDescription>
        </DialogHeader>

        {success ? (
          <div className='space-y-4 py-4'>
            <div className='rounded-lg bg-green-50 p-4 text-center'>
              <p className='text-sm font-medium text-green-900'>
                {t('publication.form.success.title', 'songs')}
              </p>
              {requestId && (
                <p className='text-xs text-green-700 mt-2'>
                  {t('publication.form.success.requestId', 'songs', {
                    id: requestId,
                  })}
                </p>
              )}
            </div>
            <p className='text-sm text-muted-foreground text-center'>
              {t('publication.form.success.adminNote', 'songs')}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className='space-y-4'>
            {/* Description Field */}
            <div className='space-y-2'>
              <Label htmlFor='description'>
                {t('publication.form.fields.description.label', 'songs')}
              </Label>
              <Textarea
                id='description'
                placeholder={t(
                  'publication.form.fields.description.placeholder',
                  'songs'
                )}
                value={description}
                onChange={e => setDescription(e.target.value)}
                disabled={isSubmitting}
                className='min-h-24 resize-none'
              />
              <div className='flex justify-between text-xs text-muted-foreground'>
                <span>
                  {t(
                    'publication.form.fields.description.characters',
                    'songs',
                    {
                      current: descriptionLength.toString(),
                      max: maxDescriptionLength.toString(),
                    }
                  )}
                </span>
                {description.length < 10 && description.length > 0 && (
                  <span className='text-amber-600'>
                    {t(
                      'publication.form.fields.description.minRequired',
                      'songs'
                    )}
                  </span>
                )}
              </div>
            </div>

            {/* Additional Info Field */}
            <div className='space-y-2'>
              <Label htmlFor='additionalInfo'>
                {t('publication.form.fields.additionalInfo.label', 'songs')}
              </Label>
              <Textarea
                id='additionalInfo'
                placeholder={t(
                  'publication.form.fields.additionalInfo.placeholder',
                  'songs'
                )}
                value={additionalInfo}
                onChange={e => setAdditionalInfo(e.target.value)}
                disabled={isSubmitting}
                className='min-h-16 resize-none'
              />
              <div className='text-xs text-muted-foreground'>
                {t(
                  'publication.form.fields.additionalInfo.characters',
                  'songs',
                  {
                    current: additionalInfoLength.toString(),
                    max: maxAdditionalInfoLength.toString(),
                  }
                )}
              </div>
            </div>

            {/* Point Price Field */}
            <div className='space-y-2'>
              <Label htmlFor='pointPrice'>
                {t('publication.form.fields.pointPrice.label', 'songs')}
              </Label>
              <div className='flex items-center gap-2'>
                <Input
                  id='pointPrice'
                  type='number'
                  min='0'
                  max='100'
                  value={pointPrice}
                  onChange={e =>
                    setPointPrice(
                      Math.min(100, Math.max(0, parseInt(e.target.value) || 0))
                    )
                  }
                  disabled={isSubmitting}
                  className='flex-1'
                />
                <span className='text-sm font-medium text-muted-foreground'>
                  {t('publication.form.fields.pointPrice.unit', 'songs')}
                </span>
              </div>

              {/* Real-time validation feedback */}
              <div className='space-y-1'>
                {pointPrice === 0 && (
                  <p className='text-xs text-blue-600 dark:text-blue-400'>
                    {t('publication.form.fields.pointPrice.free', 'songs')}
                  </p>
                )}
                {pointPrice > 0 && pointPrice <= 100 && (
                  <p className='text-xs text-green-600 dark:text-green-400'>
                    {t('publication.form.fields.pointPrice.paid', 'songs', {
                      points: pointPrice.toString(),
                    })}
                  </p>
                )}
                {pointPrice > 100 && (
                  <p className='text-xs text-amber-600 dark:text-amber-400'>
                    {t('publication.form.fields.pointPrice.capped', 'songs')}
                  </p>
                )}
                <p className='text-xs text-muted-foreground'>
                  {t('publication.form.fields.pointPrice.hint', 'songs')}
                </p>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className='rounded-lg bg-red-50 p-3 flex gap-2'>
                <AlertCircle className='h-4 w-4 text-red-600 flex-shrink-0 mt-0.5' />
                <p className='text-sm text-red-700'>{error}</p>
              </div>
            )}

            {/* Form Actions */}
            <div className='flex gap-2 pt-4'>
              <Button
                type='button'
                variant='outline'
                onClick={handleClose}
                disabled={isSubmitting}
                className='flex-1'
              >
                {t('publication.form.actions.cancel', 'songs')}
              </Button>
              <Button
                type='submit'
                disabled={!isFormValid || isSubmitting}
                className='flex-1'
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className='w-4 h-4 mr-2 animate-spin' />
                    {t('publication.form.actions.submitting', 'songs')}
                  </>
                ) : (
                  t('publication.form.actions.submit', 'songs')
                )}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
