import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { XCircle } from 'lucide-react';

export function DownloadContent(props: {
  downloadJson: () => void;
  clearAll: () => void;
  t: (key: string, locale?: string) => string;
  timestamps: number[];
}) {
  return (
    <Card>
      <CardContent className='p-3'>
        <div className='flex flex-col gap-2'>
          <Button
            onClick={props.downloadJson}
            disabled={props.timestamps.length === 0}
            className='w-full'
            variant='secondary'
          >
            {' '}
            {props.t('studio.downloadJson', 'studio')}{' '}
          </Button>
          <Button
            onClick={props.clearAll}
            variant='destructive'
            className='w-full'
          >
            {' '}
            <XCircle className='w-4 h-4 mr-2' />{' '}
            {props.t('studio.clearAll', 'studio')}{' '}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
