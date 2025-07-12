import { NextResponse } from "next/server";
import { getMusicsCollection } from "@/lib/database/collections";
import { Music } from "@/lib/types/collections";

const songs = [
  'Funky Giraffe - Are You Ready for Me Baby',
  'Gil Felix - Abraços e Beijo',
  'Ikoliks - Break It Down',
  'Itamar Haluts - Black Hole Blues',
  'MooveKa - Time to Move',
  'Noa Mazar - Sweatshirts',
  'Skygaze - Kissing the Moon',
  'WEARETHEGOOD - Bad Girls',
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

const R2_PUBLIC_URL = 'https://pub-910b3da1cdd44fafb3542c1f1d652333.r2.dev'

export async function GET() {
  try {
    const musicsCollection = await getMusicsCollection();

    const musicData: Omit<Music, '_id'>[] = [];

    for (const song of songs) {
      const [artist, title] = song.split(' - ');
      const songId = slugify(song);
      const encodedSong = encodeURIComponent(song);

      const musicUrl = `${R2_PUBLIC_URL}/musics/${encodedSong}.mp3`;
      const imageUrl = `${R2_PUBLIC_URL}/musics/${encodedSong}.png`;
      const jsonUrl = `${R2_PUBLIC_URL}/musics/${encodedSong}.json`;

      musicData.push({
        songId,
        title,
        artist,
        genre: 'Pop',
        difficulty: 2,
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
      { status: 500 },
    );
  }
}
