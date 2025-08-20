'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import {
  Coins,
  Music,
  Zap,
  Target,
  Palette,
  Rocket,
  Crown,
  Upload,
  Mic,
  ShoppingCart,
  ExternalLink,
  BarChart3,
  Repeat,
  CheckCircle,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';

interface UserPoints {
  points: number;
  premiumFeatures: string[];
  hasActiveSubscription?: boolean;
  subscriptionType?: string;
}

interface StoreItem {
  id: string;
  name: string;
  description: string;
  cost: number;
  category: 'gameplay' | 'cosmetic' | 'exclusive' | 'early_access' | 'creator';
  icon: React.ReactNode;
  badge?: string;
  available?: boolean;
  availableDate?: string;
  link?: string;
}

const storeItems: StoreItem[] = [
  {
    id: 'exclusive_music_access',
    name: 'Músicas Exclusivas',
    description: 'Acesse nossa coleção de músicas premium',
    cost: 0,
    category: 'exclusive',
    icon: <Music className='w-6 h-6' />,
    badge: 'exclusivo',
    link: '/store/exclusive-music',
  },
  {
    id: 'double_points',
    name: 'Double Points',
    description: 'Earn double points for 24 hours',
    cost: 300,
    category: 'gameplay',
    icon: <Zap className='w-6 h-6' />,
    badge: 'gameplay',
  },
  {
    id: 'practice_mode',
    name: 'Practice Mode',
    description: 'Practice songs without affecting your official score',
    cost: 400,
    category: 'gameplay',
    icon: <Target className='w-6 h-6' />,
    badge: 'gameplay',
  },
  {
    id: 'replay_system',
    name: 'Replay System',
    description: 'Save and watch replays of your best performances',
    cost: 600,
    category: 'gameplay',
    icon: <Repeat className='w-6 h-6' />,
    badge: 'gameplay',
  },
  {
    id: 'advanced_stats',
    name: 'Advanced Statistics',
    description: 'Detailed analytics and performance tracking',
    cost: 800,
    category: 'gameplay',
    icon: <BarChart3 className='w-6 h-6' />,
    badge: 'gameplay',
  },
  {
    id: 'custom_theme',
    name: 'Custom Themes',
    description: 'Unlock exclusive visual themes and customization',
    cost: 500,
    category: 'cosmetic',
    icon: <Palette className='w-6 h-6' />,
    badge: 'cosmetic',
  },
  {
    id: 'exclusive_music',
    name: 'Exclusive Music Access',
    description: 'Full access to premium exclusive song library',
    cost: 750,
    category: 'exclusive',
    icon: <Music className='w-6 h-6' />,
    badge: 'exclusive',
    link: '/store/exclusive-music',
  },
  {
    id: 'early_access',
    name: 'Early Access',
    description: 'Play new songs before official release',
    cost: 1000,
    category: 'early_access',
    icon: <Rocket className='w-6 h-6' />,
    badge: 'early_access',
  },
  {
    id: 'music_upload',
    name: 'Music Upload',
    description: 'Upload your own music tracks (10 per month)',
    cost: 1500,
    category: 'creator',
    icon: <Upload className='w-6 h-6' />,
    badge: 'creator',
  },
  {
    id: 'studio_access',
    name: 'Studio Access',
    description: 'Use the studio to create and submit music',
    cost: 2000,
    category: 'creator',
    icon: <Mic className='w-6 h-6' />,
    badge: 'creator',
  },
];

export function StoreClient() {
  const { data: session } = useSession();
  const [userPoints, setUserPoints] = useState<UserPoints>({
    points: 0,
    premiumFeatures: [],
  });
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState<string | null>(null);

  useEffect(() => {
    if (session?.user?.email) {
      fetchUserPoints();
    }
  }, [session]);

  const fetchUserPoints = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/user-points');
      if (response.ok) {
        const data = await response.json();
        setUserPoints(data);
      }
    } catch (error) {
      console.error('Error fetching user points:', error);
    } finally {
      setLoading(false);
    }
  };

  const purchaseItem = async (item: StoreItem) => {
    if (!session?.user?.email) {
      toast.error('Please login to purchase items');
      return;
    }

    if (userPoints.points < item.cost) {
      toast.error('Insufficient points');
      return;
    }

    if (userPoints.premiumFeatures.includes(item.id)) {
      toast.error('You already own this item');
      return;
    }

    setPurchasing(item.id);
    try {
      const response = await fetch('/api/store/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId: item.id, cost: item.cost }),
      });

      if (response.ok) {
        toast.success(`${item.name} purchased successfully!`);
        fetchUserPoints();
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || 'Error purchasing item');
      }
    } catch {
      toast.error('Error processing purchase');
    } finally {
      setPurchasing(null);
    }
  };

  const getBadgeColor = (category: string) => {
    switch (category) {
      case 'gameplay':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'cosmetic':
        return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'exclusive':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'early_access':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'creator':
        return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      default:
        return '';
    }
  };

  if (!session?.user) {
    return (
      <div className='container mx-auto px-4 py-8 max-w-4xl'>
        <div className='text-center'>
          <h1 className='text-3xl font-bold mb-4'>Premium Store</h1>
          <p className='text-muted-foreground'>Login to access the store</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className='container mx-auto px-4 py-6 sm:py-8 max-w-6xl'>
        <div className='flex items-center justify-center min-h-[50vh]'>
          <div className='text-center'>
            <Loader2 className='w-8 h-8 sm:w-12 sm:h-12 animate-spin mx-auto mb-4' />
            <p className='text-muted-foreground'>Loading store...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className='container mx-auto px-4 py-6 sm:py-8 max-w-6xl'>
      <div className='mb-6 sm:mb-8'>
        <h1 className='text-2xl sm:text-3xl font-bold mb-4'>Premium Store</h1>

        <Card className='mb-4 sm:mb-6'>
          <CardContent className='p-4 sm:p-6'>
            <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
              <div className='flex items-center space-x-3'>
                <Coins className='w-6 h-6 sm:w-8 sm:h-8 text-yellow-400' />
                <div>
                  <h3 className='text-lg sm:text-xl font-bold text-yellow-400'>
                    {userPoints.points}
                  </h3>
                  <p className='text-xs sm:text-sm text-muted-foreground'>
                    Your Points
                  </p>
                </div>
              </div>
              <div className='text-left sm:text-right'>
                <p className='text-xs sm:text-sm text-muted-foreground mb-2'>
                  Use your points to unlock exclusive features
                </p>
                <p className='text-xs text-muted-foreground'>
                  Earn points by playing songs and completing achievements
                </p>
                {userPoints.hasActiveSubscription && (
                  <Badge className='bg-green-500/20 text-green-400 border-green-500/30 mt-2'>
                    <Crown className='w-3 h-3 mr-1' />
                    Premium Active
                  </Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {userPoints.hasActiveSubscription && (
          <Card className='mb-4 sm:mb-6 border-green-500/30 bg-green-500/5'>
            <CardContent className='p-4 sm:p-6'>
              <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
                <div className='flex items-center space-x-3'>
                  <div className='w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center'>
                    <Crown className='w-4 h-4 sm:w-5 sm:h-5 text-white' />
                  </div>
                  <div>
                    <h3 className='text-base sm:text-lg font-bold text-green-400'>
                      {userPoints.subscriptionType?.includes('plus')
                        ? 'Premium Plus'
                        : 'Premium'}{' '}
                      Active
                    </h3>
                    <p className='text-xs sm:text-sm text-muted-foreground'>
                      {userPoints.subscriptionType?.includes('yearly')
                        ? 'Annual Plan'
                        : 'Monthly Plan'}
                    </p>
                  </div>
                </div>
                <div className='text-left sm:text-right'>
                  <Badge className='bg-green-500/20 text-green-400 border-green-500/30'>
                    <CheckCircle className='w-3 h-3 mr-1' />
                    All Features Unlocked
                  </Badge>
                  <p className='text-xs text-muted-foreground mt-1'>
                    Enjoy unlimited access to premium content
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Actions Section */}
        <div className='grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-6 sm:mb-8'>
          <Link href='/store/points'>
            <Card className='hover:bg-muted/50 transition-colors cursor-pointer border-yellow-500/30 bg-yellow-500/5'>
              <CardContent className='p-4 sm:p-6'>
                <div className='flex items-center justify-between'>
                  <div className='flex items-center space-x-3'>
                    <div className='w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-full flex items-center justify-center'>
                      <Coins className='w-4 h-4 sm:w-5 sm:h-5 text-white' />
                    </div>
                    <div>
                      <h3 className='text-base sm:text-lg font-bold text-yellow-400'>
                        Buy Points
                      </h3>
                      <p className='text-xs sm:text-sm text-muted-foreground'>
                        Purchase points packages
                      </p>
                    </div>
                  </div>
                  <ArrowRight className='w-4 h-4 sm:w-5 sm:h-5 text-yellow-400' />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href='/store/subscription'>
            <Card className='hover:bg-muted/50 transition-colors cursor-pointer border-purple-500/30 bg-purple-500/5'>
              <CardContent className='p-4 sm:p-6'>
                <div className='flex items-center justify-between'>
                  <div className='flex items-center space-x-3'>
                    <div className='w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center'>
                      <Crown className='w-4 h-4 sm:w-5 sm:h-5 text-white' />
                    </div>
                    <div>
                      <h3 className='text-base sm:text-lg font-bold text-purple-400'>
                        Premium Plans
                      </h3>
                      <p className='text-xs sm:text-sm text-muted-foreground'>
                        Subscribe for unlimited access
                      </p>
                    </div>
                  </div>
                  <ArrowRight className='w-4 h-4 sm:w-5 sm:h-5 text-purple-400' />
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>

      <Tabs defaultValue='all' className='w-full'>
        <div className='overflow-x-auto scrollbar-hide'>
          <TabsList className='grid w-full grid-cols-6 min-w-[320px] gap-1 p-1'>
            <TabsTrigger value='all' className='text-xs px-2 py-1.5 min-w-0'>
              All
            </TabsTrigger>
            <TabsTrigger
              value='gameplay'
              className='text-xs px-2 py-1.5 min-w-0'
            >
              Game
            </TabsTrigger>
            <TabsTrigger
              value='cosmetic'
              className='text-xs px-2 py-1.5 min-w-0'
            >
              Cosmetic
            </TabsTrigger>
            <TabsTrigger
              value='exclusive'
              className='text-xs px-2 py-1.5 min-w-0'
            >
              Exclusive
            </TabsTrigger>
            <TabsTrigger
              value='early_access'
              className='text-xs px-2 py-1.5 min-w-0'
            >
              Early
            </TabsTrigger>
            <TabsTrigger
              value='creator'
              className='text-xs px-2 py-1.5 min-w-0'
            >
              Creator
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value='all' className='mt-4 sm:mt-6'>
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6'>
            {storeItems.map(item => (
              <StoreItemCard
                key={item.id}
                item={item}
                userPoints={userPoints}
                onPurchase={purchaseItem}
                purchasing={purchasing === item.id}
                getBadgeColor={getBadgeColor}
              />
            ))}
          </div>
        </TabsContent>

        {['gameplay', 'cosmetic', 'exclusive', 'early_access', 'creator'].map(
          category => (
            <TabsContent
              key={category}
              value={category}
              className='mt-4 sm:mt-6'
            >
              <div className='mb-4 sm:mb-6'>
                <h2 className='text-lg sm:text-xl lg:text-2xl font-bold mb-2 capitalize'>
                  {category.replace('_', ' ')}
                </h2>
                <p className='text-sm text-muted-foreground'>
                  Unlock {category.replace('_', ' ')} features
                </p>
              </div>
              <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6'>
                {storeItems
                  .filter(item => item.category === category)
                  .map(item => (
                    <StoreItemCard
                      key={item.id}
                      item={item}
                      userPoints={userPoints}
                      onPurchase={purchaseItem}
                      purchasing={purchasing === item.id}
                      getBadgeColor={getBadgeColor}
                    />
                  ))}
              </div>
            </TabsContent>
          )
        )}
      </Tabs>
    </div>
  );
}

interface StoreItemCardProps {
  item: StoreItem;
  userPoints: UserPoints;
  onPurchase: (item: StoreItem) => void;
  purchasing: boolean;
  getBadgeColor: (category: string) => string;
}

function StoreItemCard({
  item,
  userPoints,
  onPurchase,
  purchasing,
  getBadgeColor,
}: StoreItemCardProps) {
  const hasItem = userPoints.premiumFeatures.includes(item.id);
  const canAfford = userPoints.points >= item.cost;
  const isAvailable = item.available !== false;

  return (
    <Card className='relative overflow-hidden'>
      <CardHeader className='pb-3'>
        <div className='flex items-start justify-between'>
          <div className='flex items-center space-x-3'>
            <div className='p-2 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-lg'>
              {item.icon}
            </div>
            <div className='min-w-0 flex-1'>
              <CardTitle className='text-base sm:text-lg truncate'>
                {item.name}
              </CardTitle>
              {item.badge && (
                <Badge
                  className={`mt-1 text-xs ${getBadgeColor(item.category)}`}
                >
                  {item.badge}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className='pt-0'>
        <p className='text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4 line-clamp-2'>
          {item.description}
        </p>

        {/* Show points cost for regular items */}
        {item.cost > 0 && (
          <div className='flex items-center justify-between mb-3 sm:mb-4'>
            <div className='flex items-center space-x-2'>
              <Coins className='w-4 h-4 text-yellow-400' />
              <span className='font-bold text-yellow-400 text-sm sm:text-base'>
                {item.cost}
              </span>
            </div>
          </div>
        )}

        <div className='flex items-center justify-center'>
          {item.link && item.cost === 0 ? (
            <Link href={item.link} className='w-full'>
              <Button size='sm' className='w-full text-xs sm:text-sm'>
                <ExternalLink className='w-3 h-3 sm:w-4 sm:h-4 mr-1' />
                Explorar
              </Button>
            </Link>
          ) : hasItem ? (
            <div className='w-full space-y-2'>
              <Badge className='bg-green-500/20 text-green-400 border-green-500/30 w-full justify-center text-xs'>
                <Crown className='w-3 h-3 mr-1' />
                Owned
              </Badge>
              {item.link && (
                <Link href={item.link} className='w-full'>
                  <Button
                    size='sm'
                    variant='outline'
                    className='w-full text-xs sm:text-sm'
                  >
                    <ExternalLink className='w-3 h-3 sm:w-4 sm:h-4 mr-1' />
                    Ver Detalhes
                  </Button>
                </Link>
              )}
            </div>
          ) : !isAvailable ? (
            <Badge
              variant='outline'
              className='text-muted-foreground w-full justify-center text-xs'
            >
              Coming Soon
            </Badge>
          ) : (
            <Button
              size='sm'
              onClick={() => onPurchase(item)}
              disabled={purchasing || !canAfford}
              className='w-full text-xs sm:text-sm'
            >
              {purchasing ? (
                <>
                  <Loader2 className='w-3 h-3 sm:w-4 sm:h-4 mr-1 animate-spin' />
                  Processing...
                </>
              ) : !canAfford ? (
                'Insufficient Points'
              ) : (
                <>
                  <ShoppingCart className='w-3 h-3 sm:w-4 sm:h-4 mr-1' />
                  Purchase
                </>
              )}
            </Button>
          )}
        </div>

        {item.availableDate && !isAvailable && (
          <p className='text-xs text-muted-foreground mt-2 text-center'>
            Available on {item.availableDate}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
