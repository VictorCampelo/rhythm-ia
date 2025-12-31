'use client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Coins, CreditCard, Star, Zap } from 'lucide-react';
import { PointsPackage, pointsPackages } from './UserPoints';

export function PointBuyListCard(props: {
  t: (key: string, defaultValue?: string) => string;
  stripeLoading: string | null;
  purchasePoints: (package_: PointsPackage) => void;
}) {
  return (
    <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4 sm:gap-6'>
      {pointsPackages.map(package_ => (
        <Card
          key={package_.id}
          className={`relative overflow-hidden flex flex-col ${package_.popular ? 'ring-2 ring-yellow-500/50' : ''} ${package_.bestValue ? 'ring-2 ring-green-500/50' : ''}`}
        >
          {package_.popular && (
            <div className='absolute top-4 right-4'>
              <Badge className='bg-yellow-500/20 text-yellow-400 border-yellow-500/30'>
                <Star className='w-3 h-3 mr-1' />
                {props.t('badges.popular', 'points')}
              </Badge>
            </div>
          )}
          {package_.bestValue && (
            <div className='absolute top-4 right-4'>
              <Badge className='bg-green-500/20 text-green-400 border-green-500/30'>
                <Zap className='w-3 h-3 mr-1' />
                {props.t('badges.bestValue', 'points')}
              </Badge>
            </div>
          )}

          <CardHeader className='pb-3'>
            <div className='text-center'>
              <div className='w-16 h-16 mx-auto mb-3 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-full flex items-center justify-center'>
                <Coins className='w-8 h-8 text-white' />
              </div>
              <CardTitle className='text-xl sm:text-2xl'>
                {props.t(`packages.${package_.id}.name`, 'points')}
              </CardTitle>
              <p className='text-sm text-muted-foreground mt-1'>
                {props.t(`packages.${package_.id}.description`, 'points')}
              </p>
            </div>
          </CardHeader>

          <CardContent className='pt-0 flex flex-col flex-grow'>
            <div className='text-center mb-4'>
              <div className='flex items-center justify-center gap-2 mb-2'>
                <span className='text-2xl sm:text-3xl font-bold text-yellow-400'>
                  R$ {(package_.price / 100).toFixed(2)}
                </span>
                {package_.discount && package_.discount > 0 && (
                  <span className='text-sm text-muted-foreground line-through'>
                    R$ {(package_.originalPrice! / 100).toFixed(2)}
                  </span>
                )}
              </div>
              {package_.discount && package_.discount > 0 && (
                <Badge className='bg-green-500/20 text-green-400 border-green-500/30'>
                  {props
                    .t('badges.save', 'points')
                    .replace('{discount}', package_.discount.toString())}
                </Badge>
              )}
              <p className='text-sm text-muted-foreground mt-1'>
                {package_.points} points
              </p>
            </div>

            <div className='space-y-2 mb-6 flex-grow'>
              {package_.features.map((feature, index) => (
                <div
                  key={`${package_.id}-feature-${index}`}
                  className='flex items-center gap-2'
                >
                  <CheckCircle className='w-4 h-4 text-green-400 flex-shrink-0' />
                  <span className='text-sm'>{feature}</span>
                </div>
              ))}
            </div>

            <Button
              onClick={() => props.purchasePoints(package_)}
              disabled={props.stripeLoading === package_.id}
              className='w-full mt-auto'
              size='lg'
            >
              {props.stripeLoading === package_.id ? (
                props.t('buttons.processing', 'points')
              ) : (
                <>
                  <CreditCard className='w-4 h-4 mr-2' />
                  {props.t('buttons.buyNow', 'points')}
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
