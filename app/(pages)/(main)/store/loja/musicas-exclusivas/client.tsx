'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import {
  Music,
  Play,
  ShoppingCart,
  Crown,
  Clock,
  Coins,
  Zap,
  CheckCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import Image from 'next/image';

interface ExclusiveMusic {
  id: string;
  title: string;
  artist: string;
  duration: number;
  difficulty: 'easy' | 'medium' | 'hard';
  bpm: number;
  genre: string;
  isExclusive: boolean;
  requiredFeature: string;
  previewUrl?: string;
  coverArt?: string;
  price: number;
  isPurchased?: boolean;
}

interface UserData {
  points: number;
  premiumFeatures: string[];
  hasActiveSubscription?: boolean;
  subscriptionType?: string;
  subscriptionExpiry?: string;
}

interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  benefits: string[];
  badge?: string;
  popular?: boolean;
}

const subscriptionPlans: SubscriptionPlan[] = [
  {
    id: 'premium_monthly',
    name: 'Premium',
    description: 'Complete access to all exclusive music',
    monthlyPrice: 500,
    yearlyPrice: 5000,
    benefits: [
      'Access to all exclusive music',
      'Early access to new releases',
      'Unlimited practice mode',
      'Custom themes',
      'Priority support',
    ],
  },
  {
    id: 'premium_plus',
    name: 'Premium Plus',
    description: 'Everything in Premium + creator tools',
    monthlyPrice: 800,
    yearlyPrice: 8000,
    benefits: [
      'All Premium benefits',
      'Music upload (up to 50/month)',
      'Advanced Studio access',
      'Detailed analytics',
      'Verified creator badge',
      'Revenue share from uploads',
    ],
    badge: 'Most Popular',
    popular: true,
  },
];

export function ExclusiveMusicClient() {
  const { data: session } = useSession();
  const [exclusiveMusic, setExclusiveMusic] = useState<ExclusiveMusic[]>([]);
  const [userData, setUserData] = useState<UserData>({
    points: 0,
    premiumFeatures: [],
  });
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState<string | null>(null);
  const [subscribing, setSubscribing] = useState<string | null>(null);

  useEffect(() => {
    if (session?.user?.email) {
      fetchData();
    }
  }, [session]);

  const fetchData = async () => {
    try {
      const [musicResponse, pointsResponse] = await Promise.all([
        fetch('/api/store/exclusive-music'),
        fetch('/api/user-points'),
      ]);

      if (musicResponse.ok) {
        const musicData = await musicResponse.json();
        setExclusiveMusic(musicData);
      }

      if (pointsResponse.ok) {
        const pointsData = await pointsResponse.json();
        setUserData(pointsData);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const purchaseMusic = async (music: ExclusiveMusic) => {
    if (!session?.user?.email) {
      toast.error('Please login to purchase music');
      return;
    }

    if (userData.points < music.price) {
      toast.error('Insufficient points');
      return;
    }

    setPurchasing(music.id);
    try {
      const response = await fetch('/api/store/purchase-music', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ musicId: music.id, cost: music.price }),
      });

      if (response.ok) {
        toast.success(`${music.title} comprada com sucesso!`);
        fetchData();
      } else {
        const errorData = await response.json();
        toast.error(errorData.message || 'Erro ao comprar música');
      }
    } catch {
      toast.error('Erro ao processar compra');
    } finally {
      setPurchasing(null);
    }
  };

  const purchaseSubscription = async (
    plan: SubscriptionPlan,
    isYearly: boolean = false
  ) => {
    if (!session?.user?.email) {
      toast.error('Faça login para assinar');
      return;
    }

    const cost = isYearly ? plan.yearlyPrice : plan.monthlyPrice;
    if (userData.points < cost) {
      toast.error('Pontos insuficientes');
      return;
    }

    setSubscribing(plan.id);
    try {
      const response = await fetch('/api/store/subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: plan.id,
          cost,
          isYearly,
          duration: isYearly ? 365 : 30,
        }),
      });

      if (response.ok) {
        toast.success(`Assinatura ${plan.name} ativada com sucesso!`);
        fetchData();
      } else {
        const errorData = await response.json();
        toast.error(errorData.message || 'Erro ao processar assinatura');
      }
    } catch {
      toast.error('Erro ao processar assinatura');
    } finally {
      setSubscribing(null);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'medium':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'hard':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!session?.user) {
    return (
      <div className='container mx-auto px-4 py-8 max-w-4xl'>
        <div className='text-center'>
          <h1 className='text-3xl font-bold mb-4'>Músicas Exclusivas</h1>
          <p className='text-muted-foreground'>
            Faça login para acessar músicas exclusivas
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className='container mx-auto px-4 py-8 max-w-7xl'>
      <div className='mb-8'>
        <h1 className='text-4xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent'>
          Músicas Exclusivas
        </h1>

        {/* User Status Card */}
        <Card className='mb-6'>
          <CardContent className='p-6'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center space-x-4'>
                <Coins className='w-8 h-8 text-yellow-400' />
                <div>
                  <h3 className='text-xl font-bold text-yellow-400'>
                    {userData.points}
                  </h3>
                  <p className='text-sm text-muted-foreground'>Seus Pontos</p>
                </div>

                {userData.hasActiveSubscription && (
                  <>
                    <div className='h-8 w-px bg-border mx-4' />
                    <div className='flex items-center space-x-2'>
                      <Crown className='w-6 h-6 text-purple-400' />
                      <div>
                        <p className='font-medium text-purple-400'>
                          {userData.subscriptionType}
                        </p>
                        <p className='text-xs text-muted-foreground'>
                          Ativa até {userData.subscriptionExpiry}
                        </p>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {!userData.hasActiveSubscription && (
                <Badge className='bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-400 border-purple-500/30'>
                  <Zap className='w-3 h-3 mr-1' />
                  Assine para acesso total
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue='music' className='w-full'>
        <TabsList className='grid w-full grid-cols-2'>
          <TabsTrigger value='music'>Músicas Individuais</TabsTrigger>
          <TabsTrigger value='subscription'>Planos de Assinatura</TabsTrigger>
        </TabsList>

        {/* Individual Music Tab */}
        <TabsContent value='music' className='mt-6'>
          <div className='mb-6'>
            <h2 className='text-2xl font-bold mb-2'>
              Compre Músicas Individualmente
            </h2>
            <p className='text-muted-foreground'>
              Cada música pode ser comprada separadamente ou acesse tudo com uma
              assinatura
            </p>
          </div>

          {loading ? (
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
              {[...Array(6)].map((_, i) => (
                <Card key={i} className='animate-pulse'>
                  <div className='h-48 bg-muted rounded-t-lg' />
                  <CardContent className='p-4'>
                    <div className='h-4 bg-muted rounded mb-2' />
                    <div className='h-3 bg-muted rounded mb-4' />
                    <div className='h-8 bg-muted rounded' />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
              {exclusiveMusic.map(music => {
                const isPurchased =
                  userData.premiumFeatures.includes(music.id) ||
                  userData.premiumFeatures.includes('exclusive_music') ||
                  userData.hasActiveSubscription;
                const canAfford = userData.points >= music.price;

                return (
                  <Card
                    key={music.id}
                    className='overflow-hidden hover:shadow-lg transition-shadow'
                  >
                    <div className='relative'>
                      {music.coverArt ? (
                        <Image
                          src={music.coverArt}
                          alt={music.title}
                          width={400}
                          height={192}
                          className='w-full h-48 object-cover'
                        />
                      ) : (
                        <div className='w-full h-48 bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center'>
                          <Music className='w-16 h-16 text-muted-foreground' />
                        </div>
                      )}

                      <div className='absolute top-2 left-2'>
                        <Badge className={getDifficultyColor(music.difficulty)}>
                          {music.difficulty}
                        </Badge>
                      </div>

                      <div className='absolute top-2 right-2 flex space-x-1'>
                        <Badge
                          variant='outline'
                          className='bg-black/50 text-white'
                        >
                          {music.bpm} BPM
                        </Badge>
                      </div>

                      {isPurchased && (
                        <div className='absolute bottom-2 right-2'>
                          <Badge className='bg-green-500/20 text-green-400 border-green-500/30'>
                            <CheckCircle className='w-3 h-3 mr-1' />
                            Possui
                          </Badge>
                        </div>
                      )}
                    </div>

                    <CardHeader className='pb-2'>
                      <CardTitle className='text-lg font-bold'>
                        {music.title}
                      </CardTitle>
                      <p className='text-sm text-muted-foreground'>
                        {music.artist}
                      </p>
                    </CardHeader>

                    <CardContent className='pt-0'>
                      <div className='flex items-center justify-between text-sm text-muted-foreground mb-4'>
                        <div className='flex items-center space-x-1'>
                          <Clock className='w-3 h-3' />
                          <span>{formatDuration(music.duration)}</span>
                        </div>
                        <Badge variant='outline'>{music.genre}</Badge>
                      </div>

                      <div className='flex items-center justify-between'>
                        <div className='flex items-center space-x-1'>
                          <Coins className='w-4 h-4 text-yellow-400' />
                          <span className='font-bold text-yellow-400'>
                            {music.price}
                          </span>
                        </div>

                        {isPurchased ? (
                          <Button size='sm' variant='outline' disabled>
                            <Play className='w-4 h-4 mr-1' />
                            Jogar
                          </Button>
                        ) : (
                          <Button
                            size='sm'
                            onClick={() => purchaseMusic(music)}
                            disabled={!canAfford || purchasing === music.id}
                            className={!canAfford ? 'opacity-50' : ''}
                          >
                            {purchasing === music.id ? (
                              'Comprando...'
                            ) : !canAfford ? (
                              'Pontos Insuficientes'
                            ) : (
                              <>
                                <ShoppingCart className='w-4 h-4 mr-1' />
                                Comprar
                              </>
                            )}
                          </Button>
                        )}
                      </div>

                      {music.previewUrl && (
                        <Button
                          variant='ghost'
                          size='sm'
                          className='w-full mt-2'
                        >
                          <Play className='w-4 h-4 mr-1' />
                          Preview
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* Subscription Tab */}
        <TabsContent value='subscription' className='mt-6'>
          <div className='mb-6'>
            <h2 className='text-2xl font-bold mb-2'>Planos de Assinatura</h2>
            <p className='text-muted-foreground'>
              Acesse todas as músicas exclusivas e muito mais com nossos planos
              premium
            </p>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto'>
            {subscriptionPlans.map(plan => (
              <Card
                key={plan.id}
                className={`relative overflow-hidden ${plan.popular ? 'ring-2 ring-purple-500/50' : ''}`}
              >
                {plan.popular && (
                  <div className='absolute top-0 right-0 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 py-1 text-xs font-bold'>
                    {plan.badge}
                  </div>
                )}

                <CardHeader className='pb-4'>
                  <CardTitle className='text-2xl font-bold'>
                    {plan.name}
                  </CardTitle>
                  <p className='text-muted-foreground'>{plan.description}</p>
                </CardHeader>

                <CardContent>
                  <div className='mb-6'>
                    <div className='flex items-baseline space-x-2 mb-2'>
                      <span className='text-3xl font-bold text-yellow-400'>
                        {plan.monthlyPrice}
                      </span>
                      <span className='text-muted-foreground'>/mês</span>
                    </div>
                    <div className='flex items-baseline space-x-2'>
                      <span className='text-xl font-bold text-green-400'>
                        {plan.yearlyPrice}
                      </span>
                      <span className='text-muted-foreground'>/ano</span>
                      <Badge variant='outline' className='text-xs'>
                        Economia de{' '}
                        {Math.round(
                          (1 - plan.yearlyPrice / (plan.monthlyPrice * 12)) *
                            100
                        )}
                        %
                      </Badge>
                    </div>
                  </div>

                  <div className='space-y-3 mb-6'>
                    {plan.benefits.map((benefit, index) => (
                      <div key={index} className='flex items-center space-x-2'>
                        <CheckCircle className='w-4 h-4 text-green-400 flex-shrink-0' />
                        <span className='text-sm'>{benefit}</span>
                      </div>
                    ))}
                  </div>

                  <div className='space-y-2'>
                    <Button
                      className='w-full'
                      onClick={() => purchaseSubscription(plan, false)}
                      disabled={
                        subscribing === plan.id ||
                        userData.points < plan.monthlyPrice
                      }
                    >
                      {subscribing === plan.id
                        ? 'Processando...'
                        : userData.points < plan.monthlyPrice
                          ? 'Pontos Insuficientes'
                          : `Assinar Mensal - ${plan.monthlyPrice} pontos`}
                    </Button>

                    <Button
                      variant='outline'
                      className='w-full'
                      onClick={() => purchaseSubscription(plan, true)}
                      disabled={
                        subscribing === plan.id ||
                        userData.points < plan.yearlyPrice
                      }
                    >
                      {subscribing === plan.id
                        ? 'Processando...'
                        : userData.points < plan.yearlyPrice
                          ? 'Pontos Insuficientes'
                          : `Assinar Anual - ${plan.yearlyPrice} pontos`}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
