'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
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
  CreditCard,
  Star,
  Sparkles,
  CheckCircle
} from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'
import { getStripe } from '@/lib/stripe'

interface UserPoints {
  points: number
  premiumFeatures: string[]
  hasActiveSubscription?: boolean
  subscriptionType?: string
}

interface StoreItem {
  id: string
  name: string
  description: string
  cost: number
  category: 'gameplay' | 'cosmetic' | 'exclusive' | 'early_access' | 'creator' | 'points' | 'subscription'
  icon: React.ReactNode
  badge?: string
  available?: boolean
  availableDate?: string
  link?: string
  stripeType?: 'points' | 'subscription'
  stripeAmount?: number
  stripePlanId?: string
  originalPrice?: number
  discount?: number
}

const pointsPackages: StoreItem[] = [
  {
    id: 'points_100',
    name: '100 Points',
    description: 'Perfect for getting started',
    cost: 0,
    category: 'points',
    icon: <Coins className="w-6 h-6" />,
    badge: 'points',
    stripeType: 'points',
    stripeAmount: 1000, // R$ 10,00 in cents
    originalPrice: 1000, // R$ 10,00 in cents
    discount: 0
  },
  {
    id: 'points_500',
    name: '500 Points',
    description: 'Great value for regular players',
    cost: 0,
    category: 'points',
    icon: <Coins className="w-6 h-6" />,
    badge: 'points',
    stripeType: 'points',
    stripeAmount: 4500, // R$ 45,00 in cents
    originalPrice: 5000, // R$ 50,00 in cents
    discount: 10
  },
  {
    id: 'points_1000',
    name: '1000 Points',
    description: 'Best value for power users',
    cost: 0,
    category: 'points',
    icon: <Coins className="w-6 h-6" />,
    badge: 'points',
    stripeType: 'points',
    stripeAmount: 8000, // R$ 80,00 in cents
    originalPrice: 10000, // R$ 100,00 in cents
    discount: 20
  }
]

const subscriptionPlans: StoreItem[] = [
  {
    id: 'premium_monthly',
    name: 'Premium Monthly',
    description: 'Unlock all features monthly',
    cost: 0,
    category: 'subscription',
    icon: <Star className="w-6 h-6" />,
    badge: 'subscription',
    stripeType: 'subscription',
    stripeAmount: 2990,
    stripePlanId: 'premium_monthly',
    originalPrice: 2990,
    discount: 0
  },
  {
    id: 'premium_yearly',
    name: 'Premium Yearly',
    description: 'Unlock all features yearly (Save 20%)',
    cost: 0,
    category: 'subscription',
    icon: <Star className="w-6 h-6" />,
    badge: 'subscription',
    stripeType: 'subscription',
    stripeAmount: 23920,
    stripePlanId: 'premium_yearly',
    originalPrice: 29900,
    discount: 20
  },
  {
    id: 'premium_plus_monthly',
    name: 'Premium Plus Monthly',
    description: 'Everything + Creator tools monthly',
    cost: 0,
    category: 'subscription',
    icon: <Sparkles className="w-6 h-6" />,
    badge: 'subscription',
    stripeType: 'subscription',
    stripeAmount: 4990,
    stripePlanId: 'premium_plus_monthly',
    originalPrice: 4990,
    discount: 0
  },
  {
    id: 'premium_plus_yearly',
    name: 'Premium Plus Yearly',
    description: 'Everything + Creator tools yearly (Save 25%)',
    cost: 0,
    category: 'subscription',
    icon: <Sparkles className="w-6 h-6" />,
    badge: 'subscription',
    stripeType: 'subscription',
    stripeAmount: 37420,
    stripePlanId: 'premium_plus_yearly',
    originalPrice: 49900,
    discount: 25
  }
]

const storeItems: StoreItem[] = [
  {
    id: 'exclusive_music_access',
    name: 'Músicas Exclusivas',
    description: 'Acesse nossa coleção de músicas premium',
    cost: 0,
    category: 'exclusive',
    icon: <Music className="w-6 h-6" />,
    badge: 'exclusivo',
    link: '/store/exclusive-music'
  },
  {
    id: 'double_points',
    name: 'Double Points',
    description: 'Earn double points for 24 hours',
    cost: 300,
    category: 'gameplay',
    icon: <Zap className="w-6 h-6" />,
    badge: 'gameplay'
  },
  {
    id: 'practice_mode',
    name: 'Practice Mode',
    description: 'Practice songs without affecting your official score',
    cost: 400,
    category: 'gameplay',
    icon: <Target className="w-6 h-6" />,
    badge: 'gameplay'
  },
  {
    id: 'replay_system',
    name: 'Replay System',
    description: 'Save and watch replays of your best performances',
    cost: 600,
    category: 'gameplay',
    icon: <Repeat className="w-6 h-6" />,
    badge: 'gameplay'
  },
  {
    id: 'advanced_stats',
    name: 'Advanced Statistics',
    description: 'Detailed analytics and performance tracking',
    cost: 800,
    category: 'gameplay',
    icon: <BarChart3 className="w-6 h-6" />,
    badge: 'gameplay'
  },
  {
    id: 'custom_theme',
    name: 'Custom Themes',
    description: 'Unlock exclusive visual themes and customization',
    cost: 500,
    category: 'cosmetic',
    icon: <Palette className="w-6 h-6" />,
    badge: 'cosmetic'
  },
  {
    id: 'exclusive_music',
    name: 'Exclusive Music Access',
    description: 'Full access to premium exclusive song library',
    cost: 750,
    category: 'exclusive',
    icon: <Music className="w-6 h-6" />,
    badge: 'exclusive',
    link: '/store/exclusive-music'
  },
  {
    id: 'early_access',
    name: 'Early Access',
    description: 'Play new songs before official release',
    cost: 1000,
    category: 'early_access',
    icon: <Rocket className="w-6 h-6" />,
    badge: 'early_access'
  },
  {
    id: 'music_upload',
    name: 'Music Upload',
    description: 'Upload your own music tracks (10 per month)',
    cost: 1500,
    category: 'creator',
    icon: <Upload className="w-6 h-6" />,
    badge: 'creator'
  },
  {
    id: 'studio_access',
    name: 'Studio Access',
    description: 'Use the studio to create and submit music',
    cost: 2000,
    category: 'creator',
    icon: <Mic className="w-6 h-6" />,
    badge: 'creator'
  }
]

export function StoreClient() {
  const { data: session } = useSession()
  const [userPoints, setUserPoints] = useState<UserPoints>({ points: 0, premiumFeatures: [] })
  const [loading, setLoading] = useState(true)
  const [purchasing, setPurchasing] = useState<string | null>(null)
  const [stripeLoading, setStripeLoading] = useState<string | null>(null)

  useEffect(() => {
    if (session?.user?.email) {
      fetchUserPoints()
    }
  }, [session])

  const fetchUserPoints = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/user-points')
      if (response.ok) {
        const data = await response.json()
        setUserPoints(data)
      }
    } catch (error) {
      console.error('Error fetching user points:', error)
    } finally {
      setLoading(false)
    }
  }

  const purchaseItem = async (item: StoreItem) => {
    if (!session?.user?.email) {
      toast.error('Please login to purchase items')
      return
    }

    if (userPoints.points < item.cost) {
      toast.error('Insufficient points')
      return
    }

    if (userPoints.premiumFeatures.includes(item.id)) {
      toast.error('You already own this item')
      return
    }

    setPurchasing(item.id)
    try {
      const response = await fetch('/api/store/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId: item.id, cost: item.cost })
      })

      if (response.ok) {
        toast.success(`${item.name} purchased successfully!`)
        fetchUserPoints()
      } else {
        const errorData = await response.json()
        toast.error(errorData.error || 'Error purchasing item')
      }
    } catch {
      toast.error('Error processing purchase')
    } finally {
      setPurchasing(null)
    }
  }

  const purchaseWithStripe = async (item: StoreItem) => {
    if (!session?.user?.email) {
      toast.error('Please login to purchase')
      return
    }

    if (item.stripeType === 'subscription' && userPoints.hasActiveSubscription) {
      toast.error('You already have an active subscription')
      return
    }

    setStripeLoading(item.id)
    try {
      const response = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: item.stripeType,
          amount: item.stripeAmount,
          planId: item.stripePlanId
        })
      })

      if (response.ok) {
        const { sessionId } = await response.json()
        const stripe = await getStripe()
        
        if (stripe) {
          const { error } = await stripe.redirectToCheckout({ sessionId })
          if (error) {
            toast.error(error.message)
          }
        }
      } else {
        const errorData = await response.json()
        toast.error(errorData.error || 'Error creating checkout session')
      }
    } catch (error) {
      console.error('Error:', error)
      toast.error('Error processing purchase')
    } finally {
      setStripeLoading(null)
    }
  }

  const getBadgeColor = (category: string) => {
    switch (category) {
      case 'gameplay': return 'bg-blue-500/20 text-blue-400 border-blue-500/30'
      case 'cosmetic': return 'bg-purple-500/20 text-purple-400 border-purple-500/30'
      case 'exclusive': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
      case 'early_access': return 'bg-green-500/20 text-green-400 border-green-500/30'
      case 'creator': return 'bg-orange-500/20 text-orange-400 border-orange-500/30'
      case 'points': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
      case 'subscription': return 'bg-purple-500/20 text-purple-400 border-purple-500/30'
      default: return ''
    }
  }

  if (!session?.user) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">Premium Store</h1>
          <p className="text-muted-foreground">Login to access the store</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">Premium Store</h1>
        
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Coins className="w-8 h-8 text-yellow-400" />
                <div>
                  <h3 className="text-xl font-bold text-yellow-400">{userPoints.points}</h3>
                  <p className="text-sm text-muted-foreground">Your Points</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground mb-2">
                  Use your points to unlock exclusive features
                </p>
                <p className="text-xs text-muted-foreground">
                  Earn points by playing songs and completing achievements
                </p>
                {userPoints.hasActiveSubscription && (
                  <Badge className="bg-green-500/20 text-green-400 border-green-500/30 mt-2">
                    <Crown className="w-3 h-3 mr-1" />
                    Premium Active
                  </Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {userPoints.hasActiveSubscription && (
          <Card className="mb-6 border-green-500/30 bg-green-500/5">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
                    <Crown className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-green-400">
                      {userPoints.subscriptionType?.includes('plus') ? 'Premium Plus' : 'Premium'} Active
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {userPoints.subscriptionType?.includes('yearly') ? 'Annual Plan' : 'Monthly Plan'}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    All Features Unlocked
                  </Badge>
                  <p className="text-xs text-muted-foreground mt-1">
                    Enjoy unlimited access to premium content
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-8">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="points">Buy Points</TabsTrigger>
          <TabsTrigger value="subscription">Subscriptions</TabsTrigger>
          <TabsTrigger value="gameplay">Gameplay</TabsTrigger>
          <TabsTrigger value="cosmetic">Cosmetic</TabsTrigger>
          <TabsTrigger value="exclusive">Exclusive</TabsTrigger>
          <TabsTrigger value="early_access">Early Access</TabsTrigger>
          <TabsTrigger value="creator">Creator</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {storeItems.map((item) => (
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

        <TabsContent value="points" className="mt-6">
          <div className="mb-6">
            <h2 className="text-2xl font-bold mb-2">Buy Points</h2>
            <p className="text-muted-foreground">Purchase points to unlock premium features</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {pointsPackages.map((item) => (
              <StoreItemCard
                key={item.id}
                item={item}
                userPoints={userPoints}
                onPurchase={purchaseWithStripe}
                purchasing={stripeLoading === item.id}
                getBadgeColor={getBadgeColor}
                isStripeItem={true}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="subscription" className="mt-6">
          <div className="mb-6">
            <h2 className="text-2xl font-bold mb-2">Premium Subscriptions</h2>
            <p className="text-muted-foreground">Unlock everything with a subscription</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {subscriptionPlans.map((item) => (
              <StoreItemCard
                key={item.id}
                item={item}
                userPoints={userPoints}
                onPurchase={purchaseWithStripe}
                purchasing={stripeLoading === item.id}
                getBadgeColor={getBadgeColor}
                isStripeItem={true}
              />
            ))}
          </div>
        </TabsContent>

        {['gameplay', 'cosmetic', 'exclusive', 'early_access', 'creator'].map((category) => (
          <TabsContent key={category} value={category} className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {storeItems
                .filter((item) => item.category === category)
                .map((item) => (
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
        ))}
      </Tabs>
    </div>
  )
}

interface StoreItemCardProps {
  item: StoreItem
  userPoints: UserPoints
  onPurchase: (item: StoreItem) => void
  purchasing: boolean
  getBadgeColor: (category: string) => string
  isStripeItem?: boolean
}

function StoreItemCard({ item, userPoints, onPurchase, purchasing, getBadgeColor, isStripeItem }: StoreItemCardProps) {
  const hasItem = userPoints.premiumFeatures.includes(item.id)
  const canAfford = userPoints.points >= item.cost
  const isAvailable = item.available !== false
  const isSubscription = item.stripeType === 'subscription'
  const isPoints = item.stripeType === 'points'

  // For Stripe items, check if user already has subscription
  const hasSubscription = isSubscription && userPoints.hasActiveSubscription

  return (
    <Card className="relative overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-lg">
              {item.icon}
            </div>
            <div>
              <CardTitle className="text-lg">{item.name}</CardTitle>
              {item.badge && (
                <Badge className={`mt-1 ${getBadgeColor(item.category)}`}>
                  {item.badge}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <p className="text-sm text-muted-foreground mb-4">{item.description}</p>
        
        {/* Show pricing for Stripe items */}
        {isStripeItem && item.stripeAmount && (
          <div className="mb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <CreditCard className="w-4 h-4 text-blue-400" />
                <span className="font-bold text-blue-400">
                  R$ {(item.stripeAmount / 100).toFixed(2)}
                </span>
              </div>
              {item.discount && item.discount > 0 && (
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-muted-foreground line-through">
                    R$ {(item.originalPrice! / 100).toFixed(2)}
                  </span>
                  <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                    -{item.discount}%
                  </Badge>
                </div>
              )}
            </div>
            {isPoints && (
              <p className="text-xs text-muted-foreground mt-1">
                {Math.round(item.stripeAmount / 10)} points
              </p>
            )}
            {isSubscription && (
              <p className="text-xs text-muted-foreground mt-1">
                {item.stripePlanId?.includes('yearly') ? 'per year' : 'per month'}
              </p>
            )}
          </div>
        )}
        
        {/* Show points cost for regular items */}
        {!isStripeItem && item.cost > 0 && (
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Coins className="w-4 h-4 text-yellow-400" />
              <span className="font-bold text-yellow-400">{item.cost}</span>
            </div>
          </div>
        )}
        
        <div className="flex items-center justify-center">
          {item.link && item.cost === 0 && !isStripeItem ? (
            <Link href={item.link} className="w-full">
              <Button size="sm" className="w-full">
                <ExternalLink className="w-4 h-4 mr-1" />
                Explorar
              </Button>
            </Link>
          ) : hasItem || hasSubscription ? (
            <div className="w-full space-y-2">
              <Badge className="bg-green-500/20 text-green-400 border-green-500/30 w-full justify-center">
                <Crown className="w-3 h-3 mr-1" />
                {hasSubscription ? 'Active' : 'Owned'}
              </Badge>
              {item.link && (
                <Link href={item.link} className="w-full">
                  <Button size="sm" variant="outline" className="w-full">
                    <ExternalLink className="w-4 h-4 mr-1" />
                    Ver Detalhes
                  </Button>
                </Link>
              )}
            </div>
          ) : !isAvailable ? (
            <Badge variant="outline" className="text-muted-foreground w-full justify-center">
              Coming Soon
            </Badge>
          ) : (
            <Button
              size="sm"
              onClick={() => onPurchase(item)}
              disabled={purchasing}
              className="w-full"
            >
              {purchasing ? (
                'Processing...'
              ) : isStripeItem ? (
                <>
                  <CreditCard className="w-4 h-4 mr-1" />
                  {isSubscription ? 'Subscribe' : 'Buy Now'}
                </>
              ) : (
                <>
                  <ShoppingCart className="w-4 h-4 mr-1" />
                  Purchase
                </>
              )}
            </Button>
          )}
        </div>
        
        {item.availableDate && !isAvailable && (
          <p className="text-xs text-muted-foreground mt-2 text-center">
            Available on {item.availableDate}
          </p>
        )}
      </CardContent>
    </Card>
  )
}