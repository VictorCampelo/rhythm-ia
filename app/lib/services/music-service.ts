import { getMusicsCollection } from '../database/collections';
import { Music } from '../types/collections';

export class MusicService {
  static async getAllMusic(): Promise<Music[]> {
    const musicsCollection = await getMusicsCollection();
    const musics = await musicsCollection.find().sort({ title: 1 }).toArray();
    // Manually convert ObjectId to string for predictable serialization
    return musics.map(music => ({
      ...music,
      _id: music._id?.toString()
    }));
  }

  static async getMusicById(songId: string): Promise<Music | null> {
    const musicsCollection = await getMusicsCollection();
    const music = await musicsCollection.findOne({ songId });
    if (!music) return null;
    return {
      ...music,
      _id: music._id?.toString()
    };
  }
}
