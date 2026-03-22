import { connectToDatabase } from '@/lib/database/connection';
import { withSeedAuth, withSecurity } from '@/lib/utils/api-utils';
import { NextResponse } from 'next/server';

export const POST = withSecurity(
  withSeedAuth(async () => {
    try {
      const { db } = await connectToDatabase();

      const exclusiveMusic = [
        {
          title: 'Cyber Dreams',
          artist: 'DigitalWave',
          duration: 180,
          difficulty: 'hard',
          bpm: 140,
          genre: 'Electronic',
          isExclusive: true,
          isPremium: true,
          price: 250,
          requiredFeature: 'exclusive_music_access',
          previewUrl: '/previews/cyber-dreams.mp3',
          imageUrl:
            'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&h=400&fit=crop',
          notes: {
            easy: [],
            medium: [],
            hard: [
              { time: 1000, position: 0, type: 'tap' },
              { time: 1500, position: 1, type: 'tap' },
              { time: 2000, position: 2, type: 'tap' },
              { time: 3000, position: 3, type: 'tap' },
            ],
          },
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          title: 'Neon Nights',
          artist: 'Synthwave',
          duration: 200,
          difficulty: 'medium',
          bpm: 128,
          genre: 'Synthwave',
          isExclusive: true,
          isPremium: true,
          price: 180,
          requiredFeature: 'exclusive_music_access',
          previewUrl: '/previews/neon-nights.mp3',
          imageUrl:
            'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop',
          notes: {
            easy: [],
            medium: [
              { time: 1000, position: 0, type: 'tap' },
              { time: 1400, position: 1, type: 'tap' },
              { time: 1800, position: 2, type: 'tap' },
              { time: 2200, position: 3, type: 'tap' },
            ],
            hard: [],
          },
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          title: 'Quantum Leap',
          artist: 'FutureBeats',
          duration: 220,
          difficulty: 'hard',
          bpm: 160,
          genre: 'Drum & Bass',
          isExclusive: true,
          isPremium: true,
          price: 300,
          requiredFeature: 'exclusive_music_access',
          previewUrl: '/previews/quantum-leap.mp3',
          imageUrl:
            'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&h=400&fit=crop',
          notes: {
            easy: [],
            medium: [],
            hard: [
              { time: 500, position: 0, type: 'tap' },
              { time: 750, position: 1, type: 'tap' },
              { time: 1000, position: 2, type: 'tap' },
              { time: 1500, position: 3, type: 'tap' },
              { time: 1750, position: 0, type: 'tap' },
            ],
          },
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          title: 'Starlight Serenade',
          artist: 'Celestial Harmonies',
          duration: 195,
          difficulty: 'easy',
          bpm: 110,
          genre: 'Ambient',
          isExclusive: true,
          isPremium: true,
          price: 120,
          requiredFeature: 'exclusive_music_access',
          previewUrl: '/previews/starlight-serenade.mp3',
          imageUrl:
            'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400&h=400&fit=crop',
          notes: {
            easy: [
              { time: 2000, position: 0, type: 'tap' },
              { time: 3000, position: 1, type: 'tap' },
              { time: 4000, position: 2, type: 'tap' },
              { time: 5000, position: 3, type: 'tap' },
            ],
            medium: [],
            hard: [],
          },
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          title: 'Bass Revolution',
          artist: 'SubWoofer Collective',
          duration: 210,
          difficulty: 'hard',
          bpm: 174,
          genre: 'Dubstep',
          isExclusive: true,
          isPremium: true,
          price: 280,
          requiredFeature: 'exclusive_music_access',
          previewUrl: '/previews/bass-revolution.mp3',
          imageUrl:
            'https://images.unsplash.com/photo-1487180144351-b8472da7d491?w=400&h=400&fit=crop',
          notes: {
            easy: [],
            medium: [],
            hard: [
              { time: 800, position: 0, type: 'tap' },
              { time: 1000, position: 1, type: 'tap' },
              { time: 1200, position: 2, type: 'tap' },
              { time: 1800, position: 3, type: 'tap' },
              { time: 2000, position: 0, type: 'tap' },
            ],
          },
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          title: 'Retro Fusion',
          artist: 'TimeWarp Studio',
          duration: 175,
          difficulty: 'medium',
          bpm: 132,
          genre: 'Retrowave',
          isExclusive: true,
          isPremium: true,
          price: 200,
          requiredFeature: 'exclusive_music_access',
          previewUrl: '/previews/retro-fusion.mp3',
          imageUrl:
            'https://images.unsplash.com/photo-1511379938547-c1f69b13d835?w=400&h=400&fit=crop',
          notes: {
            easy: [],
            medium: [
              { time: 1200, position: 0, type: 'tap' },
              { time: 1600, position: 1, type: 'tap' },
              { time: 2000, position: 2, type: 'tap' },
              { time: 2800, position: 3, type: 'tap' },
            ],
            hard: [],
          },
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      // Clear existing exclusive music
      await db.collection('musics').deleteMany({
        $or: [{ isExclusive: true }, { isPremium: true }],
      });

      // Insert new exclusive music
      await db.collection('musics').insertMany(exclusiveMusic);

      // Create premium features if they don't exist
      const premiumFeatures = [
        {
          id: 'exclusive_music_access',
          name: 'Acesso a Músicas Exclusivas',
          description:
            'Desbloqueie acesso a toda nossa coleção de músicas premium',
          cost: 750,
          category: 'exclusive',
          features: ['access_to_exclusive_music', 'premium_content'],
          createdAt: new Date(),
        },
        {
          id: 'premium_monthly',
          name: 'Assinatura Premium Mensal',
          description: 'Acesso completo por 30 dias',
          cost: 500,
          category: 'subscription',
          features: [
            'exclusive_music_access',
            'practice_mode',
            'custom_theme',
            'early_access',
          ],
          createdAt: new Date(),
        },
        {
          id: 'premium_plus',
          name: 'Assinatura Premium Plus',
          description: 'Acesso completo + recursos de criador',
          cost: 800,
          category: 'subscription',
          features: [
            'exclusive_music_access',
            'practice_mode',
            'custom_theme',
            'early_access',
            'music_upload',
            'studio_access',
          ],
          createdAt: new Date(),
        },
      ];

      await db.collection('premiumFeatures').deleteMany({});
      await db.collection('premiumFeatures').insertMany(premiumFeatures);

      return NextResponse.json({
        message: 'Exclusive music and premium features seeded successfully',
        musicCount: exclusiveMusic.length,
        featureCount: premiumFeatures.length,
      });
    } catch (error) {
      console.error('Error seeding exclusive music:', error);
      return NextResponse.json(
        { error: 'Failed to seed exclusive music' },
        { status: 500 }
      );
    }
  })
);
