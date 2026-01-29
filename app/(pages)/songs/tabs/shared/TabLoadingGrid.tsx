'use client';

import { Skeleton } from '@/components/ui/skeleton';
import { motion } from 'framer-motion';
import { itemVariants } from './tab-motion-variants';

interface TabLoadingGridProps {
  /** Number of skeleton cards to show */
  count?: number;
  shouldReduceMotion?: boolean;
}

export function TabLoadingGrid({
  count = 12,
  shouldReduceMotion = false,
}: TabLoadingGridProps) {
  return (
    <>
      {[...Array(count)].map((_, i) => (
        <motion.div
          key={i}
          variants={itemVariants(!!shouldReduceMotion)}
          className='space-y-2'
        >
          <Skeleton className='w-full aspect-square rounded-full' />
          <Skeleton className='h-3 sm:h-4 w-3/4 mx-auto' />
          <Skeleton className='h-3 sm:h-4 w-1/2 mx-auto' />
        </motion.div>
      ))}
    </>
  );
}
