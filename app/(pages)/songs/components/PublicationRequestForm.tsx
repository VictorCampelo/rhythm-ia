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
        setError('Please fill in all fields correctly');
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
            data.error?.message || 'Failed to submit publication request'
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
        setError('An error occurred while submitting your request');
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
          <DialogTitle>Request Publication</DialogTitle>
          <DialogDescription>
            Submit "{musicTitle}" to the community gallery for review
          </DialogDescription>
        </DialogHeader>

        {success ? (
          <div className='space-y-4 py-4'>
            <div className='rounded-lg bg-green-50 p-4 text-center'>
              <p className='text-sm font-medium text-green-900'>
                ✓ Publication request submitted successfully!
              </p>
              {requestId && (
                <p className='text-xs text-green-700 mt-2'>
                  Request ID: {requestId}
                </p>
              )}
            </div>
            <p className='text-sm text-muted-foreground text-center'>
              Admins will review your request and notify you of the decision.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className='space-y-4'>
            {/* Description Field */}
            <div className='space-y-2'>
              <Label htmlFor='description'>
                How was this music generated? *
              </Label>
              <Textarea
                id='description'
                placeholder='Describe how you created this music (e.g., using the studio, AI generation, etc.)'
                value={description}
                onChange={e => setDescription(e.target.value)}
                disabled={isSubmitting}
                className='min-h-24 resize-none'
              />
              <div className='flex justify-between text-xs text-muted-foreground'>
                <span>
                  {descriptionLength}/{maxDescriptionLength} characters
                </span>
                {description.length < 10 && description.length > 0 && (
                  <span className='text-amber-600'>
                    Minimum 10 characters required
                  </span>
                )}
              </div>
            </div>

            {/* Additional Info Field */}
            <div className='space-y-2'>
              <Label htmlFor='additionalInfo'>Additional Information</Label>
              <Textarea
                id='additionalInfo'
                placeholder='Any additional details about the music (optional)'
                value={additionalInfo}
                onChange={e => setAdditionalInfo(e.target.value)}
                disabled={isSubmitting}
                className='min-h-16 resize-none'
              />
              <div className='text-xs text-muted-foreground'>
                {additionalInfoLength}/{maxAdditionalInfoLength} characters
              </div>
            </div>

            {/* Point Price Field */}
            <div className='space-y-2'>
              <Label htmlFor='pointPrice'>Point Price (0-100) *</Label>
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
                  pts
                </span>
              </div>

              {/* Real-time validation feedback */}
              <div className='space-y-1'>
                {pointPrice === 0 && (
                  <p className='text-xs text-blue-600 dark:text-blue-400'>
                    ✓ This music will be free for all users
                  </p>
                )}
                {pointPrice > 0 && pointPrice <= 100 && (
                  <p className='text-xs text-green-600 dark:text-green-400'>
                    ✓ Users will pay {pointPrice} point
                    {pointPrice !== 1 ? 's' : ''} to add this music
                  </p>
                )}
                {pointPrice > 100 && (
                  <p className='text-xs text-amber-600 dark:text-amber-400'>
                    ⚠ Maximum 100 points allowed. Price will be capped at 100.
                  </p>
                )}
                <p className='text-xs text-muted-foreground'>
                  Set to 0 for free music, or 1-100 points for paid music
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
                Cancel
              </Button>
              <Button
                type='submit'
                disabled={!isFormValid || isSubmitting}
                className='flex-1'
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className='w-4 h-4 mr-2 animate-spin' />
                    Submitting...
                  </>
                ) : (
                  'Submit Request'
                )}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
