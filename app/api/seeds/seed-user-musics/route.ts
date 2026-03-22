import { NextResponse } from 'next/server';
import { getUserMusicsCollection } from '@/lib/database/collections';
import { withSeedAuth, withSecurity } from '@/lib/utils/api-utils';

const sampleUserMusics = [
  {
    userId: 'test-user-id', // Replace with actual user ID when running
    musicId: 'sample-music-1',
    songId: 'sample-music-1',
    title: 'Neon Dreams',
    artist: 'Cyber Synth',
    genre: 'Electronic',
    difficulty: 3,
    backgroundImageUrl: 'https://data.rhyffy.com/musics/Neon Dreams.png',
    imageUrl: 'https://data.rhyffy.com/musics/Neon Dreams.png',
    audioUrl: 'https://data.rhyffy.com/musics/Neon Dreams.mp3',
    musicUrl: 'https://data.rhyffy.com/musics/Neon Dreams.mp3',
    jsonUrl: 'https://data.rhyffy.com/musics/Neon Dreams.json',
    isPublic: false,
    status: 'published',
    version: 1,
    tags: ['electronic', 'synth', 'cyberpunk'],
    createdAt: new Date('2026-02-01T10:00:00.000Z'),
    updatedAt: new Date('2026-02-01T10:00:00.000Z'),
  },
  {
    userId: 'test-user-id',
    musicId: 'sample-music-2',
    songId: 'sample-music-2',
    title: 'Mountain Echo',
    artist: 'Nature Beats',
    genre: 'Ambient',
    difficulty: 2,
    backgroundImageUrl: 'https://data.rhyffy.com/musics/Mountain Echo.png',
    imageUrl: 'https://data.rhyffy.com/musics/Mountain Echo.png',
    audioUrl: 'https://data.rhyffy.com/musics/Mountain Echo.mp3',
    musicUrl: 'https://data.rhyffy.com/musics/Mountain Echo.mp3',
    jsonUrl: 'https://data.rhyffy.com/musics/Mountain Echo.json',
    isPublic: true,
    status: 'published',
    version: 1,
    tags: ['ambient', 'nature', 'relaxing'],
    createdAt: new Date('2026-02-02T14:30:00.000Z'),
    updatedAt: new Date('2026-02-02T14:30:00.000Z'),
  },
  {
    userId: 'test-user-id',
    musicId: 'sample-music-3',
    songId: 'sample-music-3',
    title: 'Urban Pulse',
    artist: 'City Rhythms',
    genre: 'Hip Hop',
    difficulty: 5,
    backgroundImageUrl: 'https://data.rhyffy.com/musics/Urban Pulse.png',
    imageUrl: 'https://data.rhyffy.com/musics/Urban Pulse.png',
    audioUrl: 'https://data.rhyffy.com/musics/Urban Pulse.mp3',
    musicUrl: 'https://data.rhyffy.com/musics/Urban Pulse.mp3',
    jsonUrl: 'https://data.rhyffy.com/musics/Urban Pulse.json',
    isPublic: false,
    status: 'draft',
    version: 1,
    tags: ['hip hop', 'urban', 'beats'],
    createdAt: new Date('2026-02-03T09:15:00.000Z'),
    updatedAt: new Date('2026-02-03T09:15:00.000Z'),
  },
  {
    userId: 'test-user-id',
    musicId: 'sample-music-4',
    songId: 'sample-music-4',
    title: 'Stellar Journey',
    artist: 'Cosmic Waves',
    genre: 'Space',
    difficulty: 7,
    backgroundImageUrl: 'https://data.rhyffy.com/musics/Stellar Journey.png',
    imageUrl: 'https://data.rhyffy.com/musics/Stellar Journey.png',
    audioUrl: 'https://data.rhyffy.com/musics/Stellar Journey.mp3',
    musicUrl: 'https://data.rhyffy.com/musics/Stellar Journey.mp3',
    jsonUrl: 'https://data.rhyffy.com/musics/Stellar Journey.json',
    isPublic: true,
    status: 'published',
    version: 2,
    tags: ['space', 'cosmic', 'epic'],
    createdAt: new Date('2026-02-04T16:45:00.000Z'),
    updatedAt: new Date('2026-02-04T17:00:00.000Z'),
  },
  {
    userId: 'test-user-id',
    musicId: 'sample-music-5',
    songId: 'sample-music-5',
    title: 'Forest Whisper',
    artist: 'Woodland Harmony',
    genre: 'Folk',
    difficulty: 1,
    backgroundImageUrl: 'https://data.rhyffy.com/musics/Forest Whisper.png',
    imageUrl: 'https://data.rhyffy.com/musics/Forest Whisper.png',
    audioUrl: 'https://data.rhyffy.com/musics/Forest Whisper.mp3',
    musicUrl: 'https://data.rhyffy.com/musics/Forest Whisper.mp3',
    jsonUrl: 'https://data.rhyffy.com/musics/Forest Whisper.json',
    isPublic: false,
    status: 'published',
    version: 1,
    tags: ['folk', 'acoustic', 'nature'],
    createdAt: new Date('2026-02-05T11:20:00.000Z'),
    updatedAt: new Date('2026-02-05T11:20:00.000Z'),
  },
  {
    userId: 'test-user-id',
    musicId: 'sample-music-6',
    songId: 'sample-music-6',
    title: 'Thunder Storm',
    artist: 'Storm Bringers',
    genre: 'Rock',
    difficulty: 4,
    backgroundImageUrl: 'https://data.rhyffy.com/musics/Thunder Storm.png',
    imageUrl: 'https://data.rhyffy.com/musics/Thunder Storm.png',
    audioUrl: 'https://data.rhyffy.com/musics/Thunder Storm.mp3',
    musicUrl: 'https://data.rhyffy.com/musics/Thunder Storm.mp3',
    jsonUrl: 'https://data.rhyffy.com/musics/Thunder Storm.json',
    isPublic: true,
    status: 'published',
    version: 1,
    tags: ['rock', 'thunder', 'powerful'],
    createdAt: new Date('2026-02-06T20:10:00.000Z'),
    updatedAt: new Date('2026-02-06T20:10:00.000Z'),
  },
];

export const POST = withSecurity(
  withSeedAuth(async () => {
    try {
      const userMusicsCollection = await getUserMusicsCollection();

      // Clear existing test data first
      await userMusicsCollection.deleteMany({
        userId: 'test-user-id',
        title: 'teste', // Remove old test data
      });

      // Insert sample user music data
      const operations = sampleUserMusics.map(music => ({
        updateOne: {
          filter: { songId: music.songId },
          update: { $set: music },
          upsert: true,
        },
      }));

      if (operations.length > 0) {
        await userMusicsCollection.bulkWrite(operations);
      }

      return NextResponse.json({
        message: 'User music collection seeded successfully!',
        seededCount: sampleUserMusics.length,
      });
    } catch (error) {
      console.error('Seeding failed:', error);
      return NextResponse.json(
        { message: 'Failed to seed user music collection.' },
        { status: 500 }
      );
    }
  })
);
