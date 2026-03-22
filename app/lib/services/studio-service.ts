import {
  getUserMusicsCollection,
  getUsersCollection,
} from '../database/collections';
import { uploadBufferToR2 } from '../utils/r2-upload';

// SSRF Protection: only fetch studio data from trusted origins
const ALLOWED_STUDIO_DOMAINS = [
  'data.rhyffy.com',
  'pub-rhyffy.r2.dev',
  'storage.rhyffy.com',
];

function validateStudioDataUrl(url: string): void {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error('INVALID_STUDIO_DATA_URL');
  }
  if (parsed.protocol !== 'https:') {
    throw new Error('INSECURE_STUDIO_DATA_URL');
  }
  if (!ALLOWED_STUDIO_DOMAINS.includes(parsed.hostname)) {
    throw new Error(`STUDIO_URL_DOMAIN_NOT_ALLOWED: ${parsed.hostname}`);
  }
}

export interface StudioSaveParams {
  userId: string;
  userEmail: string;
  title: string;
  artist: string;
  genre: string;
  tags?: string;
  studioDataUrl: string;
  backgroundImageUrl?: string | null;
  audioFileUrl?: string | null;
  isUpdate: boolean;
  existingSongId?: string | null;
}

export class StudioService {
  static async saveMusic(params: StudioSaveParams) {
    const {
      userId,
      userEmail,
      title,
      artist,
      genre,
      tags,
      studioDataUrl,
      backgroundImageUrl,
      audioFileUrl,
      isUpdate,
      existingSongId,
    } = params;

    // 1. Validation Logic (URLs are pre-validated in frontend)

    if (!isUpdate && !audioFileUrl) {
      throw new Error('MISSING_AUDIO_FILE');
    }

    // 2. Fetch studio data — SSRF guard: only allow trusted domains
    validateStudioDataUrl(studioDataUrl);
    const response = await fetch(studioDataUrl);
    if (!response.ok) {
      throw new Error('FAILED_TO_FETCH_STUDIO_DATA');
    }
    const studioData = await response.json();

    const userMusics = await getUserMusicsCollection();
    const users = await getUsersCollection();

    // 2.5 Upload Limit Check
    if (!isUpdate) {
      const user = await users.findOne({ email: userEmail });
      const hasActiveSubscription = user?.hasActiveSubscription || false;

      if (!hasActiveSubscription) {
        const firstDayOfMonth = new Date();
        firstDayOfMonth.setDate(1);
        firstDayOfMonth.setHours(0, 0, 0, 0);

        const uploadsThisMonth = await userMusics.countDocuments({
          creatorEmail: userEmail,
          createdAt: { $gte: firstDayOfMonth },
        });

        if (uploadsThisMonth >= 10) {
          throw new Error('UPLOAD_LIMIT_REACHED');
        }
      }
    }

    // 3. Process ID and metadata
    const songId =
      isUpdate && existingSongId
        ? existingSongId
        : `music_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

    // 3. Process Audio
    let musicUrl = '';
    if (audioFileUrl) {
      // Já temos a URL do arquivo de áudio
      musicUrl = audioFileUrl;
    } else if (isUpdate) {
      const existingMusic = await userMusics.findOne({ songId });
      musicUrl = existingMusic?.musicUrl || '';
    }

    // 4. Process Difficulties and JSONs
    const difficulties = ['easy', 'medium', 'hard'];
    const notesData: any = { easy: [], medium: [], hard: [] };

    for (const diff of difficulties) {
      const points = studioData[diff] || [];
      notesData[diff] = points; // Save to database field

      const jsonData = {
        mobile: points,
        desktop: points,
        metadata: {
          title,
          artist,
          genre,
          difficulty: diff,
          bpm: studioData.bpm || 120,
          duration: studioData.duration || 0,
          createdAt: new Date().toISOString(),
        },
      };

      const jsonBuffer = Buffer.from(JSON.stringify(jsonData));
      const jsonPath = `musics/${songId}-${diff}.json`;
      await uploadBufferToR2(jsonBuffer, jsonPath, 'application/json');
    }

    const jsonUrl = `https://data.rhyffy.com/musics/${songId}.json`;

    // 5. Process Image
    let imageUrl = '/placeholder-logo.png';
    if (backgroundImageUrl) {
      // Já temos a URL da imagem
      imageUrl = backgroundImageUrl;
    } else if (isUpdate) {
      const existingMusic = await userMusics.findOne({ songId });
      imageUrl = existingMusic?.imageUrl || '/placeholder-logo.png';
    }

    // 6. DB Update
    const musicData = {
      songId,
      title,
      artist,
      genre,
      bpm: studioData.bpm || 120,
      duration: studioData.duration || 0,
      musicUrl,
      imageUrl,
      coverArt: imageUrl,
      jsonUrl,
      tags: tags ? tags.split(',').map((tag: string) => tag.trim()) : [],
      notes: notesData, // Use the populated notes data
      playCount: 0,
      averageScore: 0,
      isPublic: false,
      isExclusive: false,
      isPremium: false,
      isProcessed: true,
      isStudioCreated: true,
      creatorEmail: userEmail,
      status: 'active',
      releaseDate: new Date(),
      updatedAt: new Date(),
      userId: userId,
    };

    if (isUpdate) {
      // IDOR guard: ensure only the owner can update their song
      const result = await userMusics.updateOne(
        { songId, creatorEmail: userEmail },
        { $set: musicData }
      );
      if (result.matchedCount === 0) {
        throw new Error('SONG_NOT_FOUND_OR_UNAUTHORIZED');
      }
    } else {
      await userMusics.insertOne({
        ...musicData,
        createdAt: new Date(),
      } as any);

      await users.updateOne(
        { email: userEmail },
        {
          $inc: { createdMusicCount: 1 } as any,
          $set: { lastMusicCreatedAt: new Date() } as any,
        }
      );
    }

    return { songId };
  }
}
