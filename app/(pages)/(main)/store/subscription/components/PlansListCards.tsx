'use client';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Crown, Star, Zap } from 'lucide-react';
import { PlanContentCard } from './PlanContentCard';
import { SubscriptionPlan, UserPoints } from './UserPoints';

export function PlansListCards(props: {
  t: (key: string, scope: string) => string;
  userPoints: UserPoints;
  subscriptionPlans: SubscriptionPlan[];
  isLoading: boolean;
  stripeLoading: string | null;
  subscribeToPlan: (plan: SubscriptionPlan) => void;
}) {
  return (
    <div className='grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8'>
      {props.subscriptionPlans.map((plan: SubscriptionPlan) => (
        <Card
          key={plan.id}
          className={`relative overflow-hidden flex flex-col h-full ${plan.popular ? 'ring-2 ring-yellow-500/50' : ''} ${plan.bestValue ? 'ring-2 ring-green-500/50' : ''}`}
        >
          {plan.popular && (
            <div className='absolute top-4 right-4'>
              <Badge className='bg-yellow-500/20 text-yellow-400 border-yellow-500/30'>
                <Star className='w-3 h-3 mr-1' />
                {props.t('badges.popular', 'subscription')}
              </Badge>
            </div>
          )}
          {plan.bestValue && (
            <div className='absolute top-4 right-4'>
              <Badge className='bg-green-500/20 text-green-400 border-green-500/30'>
                <Zap className='w-3 h-3 mr-1' />
                {props.t('badges.bestValue', 'subscription')}
              </Badge>
            </div>
          )}

          <CardHeader className='pb-4'>
            <div className='text-center'>
              <div className='w-16 h-16 mx-auto mb-3 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center'>
                <Crown className='w-8 h-8 text-white' />
              </div>
              <CardTitle className='text-xl sm:text-2xl'>
                {props.t(`plans.${plan.name}.name`, 'subscription')}
              </CardTitle>
              <p className='text-sm text-muted-foreground mt-1'>
                {props.t(`plans.${plan.name}.description`, 'subscription')}
              </p>
            </div>
          </CardHeader>

          <PlanContentCard
            t={props.t}
            subscribeToPlan={props.subscribeToPlan}
            stripeLoading={props.stripeLoading}
            userPoints={props.userPoints}
            isLoading={props.isLoading}
            plan={plan}
          />
        </Card>
      ))}
    </div>
  );
}
