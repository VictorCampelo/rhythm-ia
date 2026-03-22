import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/database/connection';
import { withSeedAuth, withSecurity } from '@/lib/utils/api-utils';

const premiumMusic = [
  {
    title: 'Neon Dreams',
    artist: 'SynthWave Studio',
    duration: 195,
    difficulty: 'medium',
    bpm: 128,
    genre: 'Electronic',
    isExclusive: true,
    requiredFeature: 'exclusive_music',
    price: 100,
    tags: ['electronic', 'synthwave', 'premium'],
    releaseDate: new Date('2024-01-15'),
    season: null,
    audioUrl: '/audio/premium/neon-dreams.mp3',
    previewUrl: '/audio/previews/neon-dreams-preview.mp3',
    coverArt: '/images/covers/neon-dreams.jpg',
  },
  {
    title: 'Digital Fortress',
    artist: 'CyberBeats',
    duration: 220,
    difficulty: 'hard',
    bpm: 140,
    genre: 'Drum & Bass',
    isExclusive: true,
    requiredFeature: 'exclusive_music',
    price: 150,
    tags: ['dnb', 'electronic', 'premium'],
    releaseDate: new Date('2024-01-20'),
    season: null,
    audioUrl: '/audio/premium/digital-fortress.mp3',
    previewUrl: '/audio/previews/digital-fortress-preview.mp3',
    coverArt: '/images/covers/digital-fortress.jpg',
  },
  {
    title: 'Quantum Leap',
    artist: 'Future Bass Collective',
    duration: 180,
    difficulty: 'medium',
    bpm: 110,
    genre: 'Future Bass',
    isExclusive: true,
    requiredFeature: 'exclusive_music',
    price: 120,
    tags: ['future bass', 'melodic', 'premium'],
    releaseDate: new Date('2024-01-25'),
    season: null,
    audioUrl: '/audio/premium/quantum-leap.mp3',
    previewUrl: '/audio/previews/quantum-leap-preview.mp3',
    coverArt: '/images/covers/quantum-leap.jpg',
  },
  {
    title: 'Midnight Runner',
    artist: 'Retro Gaming',
    duration: 165,
    difficulty: 'easy',
    bpm: 120,
    genre: 'Chiptune',
    isExclusive: true,
    requiredFeature: 'exclusive_music',
    price: 80,
    tags: ['chiptune', 'retro', 'premium'],
    releaseDate: new Date('2024-02-01'),
    season: null,
    audioUrl: '/audio/premium/midnight-runner.mp3',
    previewUrl: '/audio/previews/midnight-runner-preview.mp3',
    coverArt: '/images/covers/midnight-runner.jpg',
  },
  {
    title: 'Cosmic Journey',
    artist: 'Space Ambient',
    duration: 240,
    difficulty: 'hard',
    bpm: 85,
    genre: 'Ambient',
    isExclusive: true,
    requiredFeature: 'exclusive_music',
    price: 200,
    tags: ['ambient', 'space', 'premium'],
    releaseDate: new Date('2024-02-05'),
    season: null,
    audioUrl: '/audio/premium/cosmic-journey.mp3',
    previewUrl: '/audio/previews/cosmic-journey-preview.mp3',
    coverArt: '/images/covers/cosmic-journey.jpg',
  },
  {
    title: 'Bass Drop Revolution',
    artist: 'Heavy Dubstep',
    duration: 200,
    difficulty: 'hard',
    bpm: 150,
    genre: 'Dubstep',
    isExclusive: true,
    requiredFeature: 'exclusive_music',
    price: 180,
    tags: ['dubstep', 'heavy', 'premium'],
    releaseDate: new Date('2024-02-10'),
    season: null,
    audioUrl: '/audio/premium/bass-drop-revolution.mp3',
    previewUrl: '/audio/previews/bass-drop-revolution-preview.mp3',
    coverArt: '/images/covers/bass-drop-revolution.jpg',
  },
];

export const POST = withSecurity(
  withSeedAuth(async () => {
    try {
      const { db } = await connectToDatabase();

      // Add exclusive music to the musics collection
      const musicDocuments = premiumMusic.map(music => ({
        ...music,
        createdAt: new Date(),
        updatedAt: new Date(),
        notes: {
          easy: [],
          medium: [],
          hard: [],
        },
        playCount: 0,
        averageScore: 0,
        isProcessed: false, // Will need to be processed by the audio pipeline
      }));

      // Check if exclusive music already exists
      const existingMusic = await db
        .collection('musics')
        .find({ isExclusive: true })
        .toArray();

      if (existingMusic.length > 0) {
        // Update existing exclusive music
        for (const music of musicDocuments) {
          await db
            .collection('musics')
            .updateOne(
              { title: music.title, artist: music.artist },
              { $set: { ...music, updatedAt: new Date() } },
              { upsert: true }
            );
        }
      } else {
        // Insert new exclusive music
        await db.collection('musics').insertMany(musicDocuments);
      }

      return NextResponse.json({
        message: 'Premium music seeded successfully',
        musicCount: premiumMusic.length,
      });
    } catch (error) {
      console.error('Error seeding premium music:', error);
      return NextResponse.json(
        { error: 'Failed to seed premium music' },
        { status: 500 }
      );
    }
  })
);
