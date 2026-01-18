import {
  ALLOWED_AUDIO_TYPES,
  ALLOWED_IMAGE_TYPES,
  MAX_AUDIO_SIZE,
  MAX_IMAGE_SIZE,
} from '../constants/storage';
import {
  getUserMusicsCollection,
  getUsersCollection,
} from '../database/collections';
import { uploadBufferToR2, uploadToR2 } from '../utils/r2-upload';

export interface StudioSaveParams {
  userId: string;
  userEmail: string;
  title: string;
  artist: string;
  genre: string;
  tags?: string;
  studioDataUrl: string;
  backgroundImage?: File | null;
  audioFile?: File | null;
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
      backgroundImage,
      audioFile,
      isUpdate,
      existingSongId,
    } = params;

    // 1. Validation Logic
    if (audioFile && audioFile.size > MAX_AUDIO_SIZE) {
      throw new Error('AUDIO_TOO_LARGE');
    }

    if (audioFile && !ALLOWED_AUDIO_TYPES.has(audioFile.type)) {
      throw new Error('INVALID_AUDIO_TYPE');
    }

    if (backgroundImage && backgroundImage.size > MAX_IMAGE_SIZE) {
      throw new Error('IMAGE_TOO_LARGE');
    }

    if (backgroundImage && !ALLOWED_IMAGE_TYPES.has(backgroundImage.type)) {
      throw new Error('INVALID_IMAGE_TYPE');
    }

    if (!isUpdate && !audioFile) {
      throw new Error('MISSING_AUDIO_FILE');
    }

    // 2. Fetch studio data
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
    if (audioFile) {
      const audioExt = audioFile.name.split('.').pop() || 'mp3';
      const audioPath = `musics/${songId}.${audioExt}`;
      musicUrl = await uploadToR2(audioFile, audioPath);
    } else if (isUpdate) {
      const existingMusic = await userMusics.findOne({ songId });
      musicUrl = existingMusic?.musicUrl || '';
    }

    // 4. Process Difficulties and JSONs
    const difficulties = ['easy', 'medium', 'hard'];
    for (const diff of difficulties) {
      const points = studioData[diff] || [];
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
    if (backgroundImage && backgroundImage.size > 0) {
      const imageExt = backgroundImage.name.split('.').pop() || 'png';
      const imagePath = `musics/${songId}.${imageExt}`;
      imageUrl = await uploadToR2(backgroundImage, imagePath);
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
      notes: { easy: [], medium: [], hard: [] },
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
      await userMusics.updateOne({ songId }, { $set: musicData });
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
