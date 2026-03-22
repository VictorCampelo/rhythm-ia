import { NextResponse } from 'next/server';
import { getMusicsCollection } from '@/lib/database/collections';
import { Music } from '@/lib/types/collections';
import { withSeedAuth, withSecurity } from '@/lib/utils/api-utils';

const songs = [
  {
    title: 'Funky Giraffe - Are You Ready for Me Baby',
    seasonId: 'season-1',
  },
  {
    title: 'Gil Felix - Abraços e Beijo',
    seasonId: 'season-1',
  },
  {
    title: 'Ikoliks - Break It Down',
    seasonId: 'season-1',
  },
  {
    title: 'Itamar Haluts - Black Hole Blues',
    seasonId: 'season-1',
  },
  {
    title: 'MooveKa - Time to Move',
    seasonId: 'season-2',
  },
  {
    title: 'Noa Mazar - Sweatshirts',
    seasonId: 'season-2',
  },
  {
    title: 'Skygaze - Kissing the Moon',
    seasonId: 'season-2',
  },
  {
    title: 'WEARETHEGOOD - Bad Girls',
    seasonId: 'season-2',
  },
];

function slugify(text: string) {
  return text
    .toString()
    .toLowerCase()
    .replace(/\s+/g, '-') // Replace spaces with -
    .replace(/[^\w-]+/g, '') // Remove all non-word chars
    .replace(/--+/g, '-') // Replace multiple - with single -
    .replace(/^-+/, '') // Trim - from start of text
    .replace(/-+$/, ''); // Trim - from end of text
}

const R2_PUBLIC_URL = 'https://data.rhyffy.com';

export const GET = withSecurity(
  withSeedAuth(async () => {
    try {
      const musicsCollection = await getMusicsCollection();

      const musicData: Omit<Music, '_id'>[] = [];

      for (const song of songs) {
        const [artist, title] = song.title.split(' - ');
        const songId = slugify(song.title);
        const encodedSong = encodeURIComponent(song.title);

        const musicUrl = `${R2_PUBLIC_URL}/musics/${encodedSong}.mp3`;
        const imageUrl = `${R2_PUBLIC_URL}/musics/${encodedSong}.png`;
        const jsonUrl = `${R2_PUBLIC_URL}/musics/${encodedSong}.json`;

        musicData.push({
          songId,
          title,
          artist,
          genre: 'Pop',
          difficulty: 2,
          seasonId: song.seasonId,
          musicUrl,
          imageUrl,
          jsonUrl,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }

      const operations = musicData.map(music => ({
        updateOne: {
          filter: { songId: music.songId },
          update: { $set: music },
          upsert: true,
        },
      }));

      if (operations.length > 0) {
        await musicsCollection.bulkWrite(operations);
      }

      return NextResponse.json({
        message: 'Music library seeded successfully!',
        seededCount: musicData.length,
      });
    } catch (error) {
      console.error('Seeding failed:', error);
      return NextResponse.json(
        { message: 'Failed to seed music library.' },
        { status: 500 }
      );
    }
  })
);
