import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@radix-ui/react-accordion';
import {
  JSXElementConstructor,
  Key,
  ReactElement,
  ReactNode,
  ReactPortal,
} from 'react';

export default function StudioSetTimeStamp(props: {
  t: (key: string, defaultValue?: string) => string;
  isViewportMobile: boolean;
  timestamps: number[];
  generationResult: any;
  selectedGroupIndex: number;
  selectGroup: (index: number) => void;
}) {
  return (
    <Accordion
      type='single'
      collapsible
      className='w-full'
      defaultValue={props.isViewportMobile ? undefined : 'item-1'}
    >
      <AccordionItem value='item-1'>
        <AccordionTrigger className='text-base font-semibold px-4'>
          {props.t('studio.detailsAndData', 'studio')}
        </AccordionTrigger>
        <AccordionContent className='p-0'>
          <Accordion type='single' collapsible className='w-full'>
            <AccordionItem value='sub-item-1'>
              <AccordionTrigger className='text-sm px-4'>
                {props.t('studio.recordedTimestamps', 'studio')} (
                {props.timestamps.length})
              </AccordionTrigger>
              <AccordionContent className='p-2'>
                <div className='h-48 overflow-y-auto rounded-md border p-2 space-y-1'>
                  {props.timestamps.map((time, index) => (
                    <li
                      key={index + time}
                      className='flex justify-between items-center text-sm'
                    >
                      {' '}
                      <span>#{index + 1}</span>{' '}
                      <span className='font-mono'>{time.toFixed(3)}s</span>{' '}
                    </li>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
            {props.generationResult && (
              <AccordionItem value='sub-item-2'>
                <AccordionTrigger className='text-sm px-4'>
                  {props.t('studio.generatedPoints', 'studio')} (
                  {props.generationResult.points.length})
                </AccordionTrigger>
                <AccordionContent className='p-2'>
                  <div className='h-48 overflow-y-auto rounded-md border p-2 space-y-1'>
                    {props.generationResult.groups.map(
                      (group: any[], groupIndex: number) => (
                        <button
                          type='button'
                          key={groupIndex + group[0].groupId}
                          onClick={() => props.selectGroup(groupIndex)}
                          onKeyDown={e => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              props.selectGroup(groupIndex);
                            }
                          }}
                          className={`w-full text-left border-l-2 pl-2 text-xs cursor-pointer hover:bg-muted/50 rounded p-1 transition-colors ${props.selectedGroupIndex === groupIndex ? 'bg-muted' : ''}`}
                          style={{
                            borderColor: group[0]?.color,
                          }}
                        >
                          <div className='font-medium flex justify-between items-center'>
                            {' '}
                            <span>
                              {props
                                .t('studio.groupInfo', 'studio')
                                .replace('{index}', (groupIndex + 1).toString())
                                .replace('{count}', group.length.toString())}
                            </span>{' '}
                            <span className='text-xs text-muted-foreground'>
                              {(group[0]?.time / 1000).toFixed(1)}s
                            </span>{' '}
                          </div>
                          {group
                            .slice(0, 3)
                            .map(
                              (point: {
                                id: Key | null | undefined;
                                number:
                                  | string
                                  | number
                                  | bigint
                                  | boolean
                                  | ReactElement<
                                      unknown,
                                      string | JSXElementConstructor<any>
                                    >
                                  | Iterable<ReactNode>
                                  | ReactPortal
                                  | Promise<
                                      | string
                                      | number
                                      | bigint
                                      | boolean
                                      | ReactPortal
                                      | ReactElement<
                                          unknown,
                                          string | JSXElementConstructor<any>
                                        >
                                      | Iterable<ReactNode>
                                      | null
                                      | undefined
                                    >
                                  | null
                                  | undefined;
                                time: number;
                              }) => (
                                <div
                                  key={point.id}
                                  className='ml-2 text-muted-foreground'
                                >
                                  {' '}
                                  #{point.number} -{' '}
                                  {(point.time / 1000).toFixed(3)}s{' '}
                                </div>
                              )
                            )}
                          {group.length > 3 && (
                            <div className='ml-2 text-muted-foreground'>
                              {' '}
                              {props
                                .t('studio.andMore', 'studio')
                                .replace(
                                  '{count}',
                                  (group.length - 3).toString()
                                )}{' '}
                            </div>
                          )}
                        </button>
                      )
                    )}
                  </div>
                </AccordionContent>
              </AccordionItem>
            )}
          </Accordion>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
