'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { GameResult } from '@/lib/types/collections';
import { useIntl } from '@/providers/IntlProvider';
import { Check, Copy, MessageCircle, Twitter } from 'lucide-react';
import { useState } from 'react';
import ShareCard from './ShareCard';

interface ShareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  result: GameResult | null;
  rank: number | null;
}

export function ShareDialog({
  open,
  onOpenChange,
  result,
  rank,
}: ShareDialogProps) {
  const { t } = useIntl();
  const [copied, setCopied] = useState(false);

  if (!result) return null;

  const url = window.location.href;
  const text = t('shareText', 'shareDialog')
    .replace('{rank}', String(rank || ''))
    .replace('{songName}', result.songName)
    .replace('{score}', result.score.toLocaleString());

  const handleCopy = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareOnTwitter = () => {
    const twitterUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(
      url
    )}&text=${encodeURIComponent(text)}`;
    window.open(twitterUrl, '_blank');
  };

  const shareOnWhatsApp = () => {
    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(
      text + ' ' + url
    )}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='bg-slate-900/90 backdrop-blur-lg border-purple-500/30 text-white w-full max-w-xs sm:max-w-md md:max-w-lg lg:max-w-xl'>
        <DialogHeader>
          <DialogTitle className='text-xl sm:text-2xl font-bold text-center bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent'>
            {t('shareYourResult', 'shareDialog')}
          </DialogTitle>
          <DialogDescription className='text-center text-slate-400 text-sm sm:text-base'>
            {t('showFriendsScore', 'shareDialog')}
          </DialogDescription>
        </DialogHeader>

        <div className='my-4'>
          <ShareCard
            songName={result.songName || 'Unknown Song'}
            score={result.score.toLocaleString()}
            maxCombo={result.maxCombo.toString()}
            accuracy={result.accuracy.toFixed(1)}
          />
        </div>

        <div className='flex flex-col gap-3'>
          <div className='relative'>
            <input
              type='text'
              readOnly
              value={url}
              className='w-full bg-slate-800 border border-slate-700 rounded-lg p-2 sm:p-3 pr-20 text-xs sm:text-sm text-slate-300'
            />
            <Button
              size='sm'
              onClick={handleCopy}
              className='absolute right-1 top-1/2 -translate-y-1/2'
            >
              {copied ? (
                <Check className='w-4 h-4' />
              ) : (
                <Copy className='w-4 h-4' />
              )}
            </Button>
          </div>
          <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
            <Button
              onClick={shareOnTwitter}
              variant='outline'
              className='w-full border-sky-400/50 text-sky-300 hover:bg-sky-400/10 hover:text-sky-200'
            >
              <Twitter className='w-4 h-4 mr-2' />{' '}
              {t('shareOnTwitter', 'shareDialog')}
            </Button>
            <Button
              onClick={shareOnWhatsApp}
              variant='outline'
              className='w-full border-green-400/50 text-green-300 hover:bg-green-400/10 hover:text-green-200'
            >
              <MessageCircle className='w-4 h-4 mr-2' />{' '}
              {t('shareOnWhatsApp', 'shareDialog')}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
