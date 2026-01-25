'use client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CardContent } from '@/components/ui/card';
import { CheckCircle, CreditCard, Music, Sparkles } from 'lucide-react';
import { SubscriptionPlan, UserPoints, iconMap } from './UserPoints';

interface PlanContentCardProps {
  t: (key: string, scope: string) => string;
  subscribeToPlan: (plan: SubscriptionPlan) => void;
  stripeLoading: string | null;
  userPoints: UserPoints;
  isLoading: boolean;
  plan: SubscriptionPlan;
}

export function PlanContentCard({
  t,
  subscribeToPlan,
  stripeLoading,
  userPoints,
  isLoading,
  plan,
}: PlanContentCardProps) {
  const isDisabled =
    stripeLoading === plan.id || userPoints.hasActiveSubscription || isLoading;

  const buttonText =
    stripeLoading === plan.id
      ? t('buttons.processing', 'subscription')
      : userPoints.hasActiveSubscription
        ? t('alreadySubscribed', 'subscription')
        : isLoading
          ? t('loading', 'subscription')
          : null;

  return (
    <CardContent className='pt-0 flex flex-col flex-grow'>
      {/* Pricing Section */}
      <div className='relative p-4 rounded-xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20 mb-5'>
        <div className='flex items-baseline justify-center gap-1'>
          <span className='text-sm text-muted-foreground'>R$</span>
          <span className='text-3xl font-extrabold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent'>
            {(plan.price / 100).toFixed(2)}
          </span>
          {plan.discount && plan.discount > 0 && (
            <span className='text-sm text-muted-foreground/60 line-through ml-2'>
              R$ {(plan.originalPrice! / 100).toFixed(2)}
            </span>
          )}
        </div>
        <p className='text-center text-xs text-muted-foreground mt-1'>
          {plan.interval === 'monthly'
            ? t('monthly', 'subscription')
            : t('yearly', 'subscription')}
        </p>
        {plan.discount && plan.discount > 0 && (
          <div className='absolute -top-2 -right-2'>
            <Badge className='bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0 shadow-lg shadow-green-500/25 text-xs px-2 py-0.5'>
              <Sparkles className='w-3 h-3 mr-1' />-{plan.discount}%
            </Badge>
          </div>
        )}
      </div>

      {/* Features Grid */}
      <div className='grid grid-cols-2 gap-2 mb-5'>
        {plan.features.map((feature, i) => (
          <div
            key={i}
            className='group p-3 rounded-lg bg-muted/30 hover:bg-muted/50 border border-transparent hover:border-purple-500/30 transition-all duration-200'
          >
            <div className='flex items-center gap-2 mb-1'>
              <div className='p-1.5 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-md text-purple-400 group-hover:scale-110 transition-transform'>
                {iconMap[feature.icon] || <Music className='w-3.5 h-3.5' />}
              </div>
              <p className='text-xs font-semibold truncate'>{feature.name}</p>
            </div>
            <p className='text-[10px] text-muted-foreground leading-tight line-clamp-2'>
              {feature.description}
            </p>
          </div>
        ))}
      </div>

      {/* Benefits List */}
      <div className='grid grid-cols-1 gap-1.5 mb-5 flex-grow'>
        {plan.benefits.map((benefit, i) => (
          <div
            key={i}
            className='flex items-center gap-2 p-2 rounded-md hover:bg-green-500/5 transition-colors'
          >
            <div className='p-0.5 rounded-full bg-green-500/20'>
              <CheckCircle className='w-3 h-3 text-green-400' />
            </div>
            <span className='text-xs text-muted-foreground'>{benefit}</span>
          </div>
        ))}
      </div>

      {/* CTA Button */}
      <Button
        onClick={() => subscribeToPlan(plan)}
        disabled={isDisabled}
        className='w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 transition-all duration-300'
        size='lg'
      >
        {buttonText || (
          <>
            <CreditCard className='w-4 h-4 mr-2' />
            {t('buttons.subscribeNow', 'subscription')}
          </>
        )}
      </Button>
    </CardContent>
  );
}
