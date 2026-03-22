import fs from 'fs';
import path from 'path';

import clientPromise from '../database/mongodb';
import {
  getMusicsCollection,
  getUserMusicsCollection,
  getUsersCollection,
} from '../database/collections';
import { Music, UserMusic } from '../types/collections';
import { SecurityValidationService } from './security-validation-service';

export interface ConversionResult {
  success: boolean;
  message: string;
  convertedMusic?: {
    songId: string;
    originalUserId: string;
    systemMusicId: string;
    conversionDate: Date;
  };
  error?: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export interface ConversionCriteria {
  minPlays?: number;
  minRating?: number;
  isPublic?: boolean;
  hasQualityScore?: boolean;
  dateRange?: { start: Date; end: Date };
  pentestObjective?: string;
  selectedFiles?: string[];
}

export class MusicConversionService {
  /**
   * Converte uma música de usuário para música do sistema
   */
  static async convertUserMusicToSystemMusic(
    adminEmail: string,
    songId: string,
    addToSeasonId?: string,
    conversionReason?: string,
    pentestObjective?: string
  ): Promise<ConversionResult> {
    try {
      // 1. Validar permissões de admin
      const hasPermission =
        await SecurityValidationService.validateAdminPermissions(adminEmail);
      if (!hasPermission) {
        return {
          success: false,
          message:
            'Permission denied: Insufficient privileges for music conversion',
          error: 'INSUFFICIENT_PRIVILEGES',
        };
      }

      // 2. Verificar limites de taxa para prevenir abuso
      const withinRateLimit =
        await SecurityValidationService.checkConversionRateLimits(adminEmail);
      if (!withinRateLimit) {
        return {
          success: false,
          message:
            'Rate limit exceeded: Too many conversions in a short time period',
          error: 'RATE_LIMIT_EXCEEDED',
        };
      }

      // 3. Buscar música original na coleção userMusics
      const userMusicsCollection = await getUserMusicsCollection();
      const originalMusic = (await userMusicsCollection.findOne({
        songId,
      })) as UserMusic | null;

      if (!originalMusic) {
        return {
          success: false,
          message: 'Original music not found',
          error: 'MUSIC_NOT_FOUND',
        };
      }

      // 4. Verificar se já foi convertida anteriormente
      const isDuplicate =
        await SecurityValidationService.checkDuplicateConversion(songId);
      if (isDuplicate) {
        return {
          success: false,
          message: 'Music has already been converted to system music',
          error: 'DUPLICATE_CONVERSION',
        };
      }

      // 5. Validar critérios de conversão
      const validation = await this.validateConversionEligibility(songId);
      if (!validation.isValid) {
        return {
          success: false,
          message: `Music does not meet conversion criteria: ${validation.errors.join(', ')}`,
          error: 'VALIDATION_FAILED',
        };
      }

      // 6. Validar segurança da música
      const securityValidation =
        await SecurityValidationService.validateMusicForConversion(
          songId,
          pentestObjective
        );
      if (!securityValidation.isValid) {
        return {
          success: false,
          message: `Music failed security validation: ${securityValidation.errors.join(', ')}`,
          error: 'SECURITY_VALIDATION_FAILED',
        };
      }

      // 7. Criar entrada na coleção musics com dados transformados
      const musicsCollection = await getMusicsCollection();

      // Gerar novo ID para a música no sistema principal
      const systemMusicId = `sys_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

      const convertedMusic: Music = {
        songId: systemMusicId, // Novo ID para o sistema principal
        title: originalMusic.title,
        artist: originalMusic.artist,
        genre: originalMusic.genre,
        difficulty: originalMusic.difficulty || 'medium',
        musicUrl: originalMusic.musicUrl,
        imageUrl: originalMusic.imageUrl,
        jsonUrl: originalMusic.jsonUrl,
        bpm: originalMusic.bpm,
        duration: originalMusic.duration,
        tags: originalMusic.tags,
        playCount: originalMusic.playCount || 0,
        averageScore: originalMusic.averageScore || 0,

        // Campos específicos para músicas convertidas
        originalCreatorId: originalMusic.userId || originalMusic.creatorEmail,
        originalCreatorEmail: originalMusic.creatorEmail,
        convertedFromUserMusic: true,
        conversionDate: new Date(),
        conversionReason: conversionReason || 'admin_conversion',
        originalSongId: originalMusic.songId,
        creatorAttribution: `Original by ${originalMusic.creatorEmail}`,

        // Campos para integração completa
        isFeatured: false,
        isPublic: true, // Torna pública automaticamente quando convertida
        isStudioCreated: true,
        isProcessed: true,
        status: 'active',
        releaseDate: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),

        // Dados específicos para funcionar no sistema principal
        notes: originalMusic.notes || {
          easy: [],
          medium: [],
          hard: [],
        },
        seasonId: addToSeasonId,
        isPremium: false,
        isExclusive: false,
        requiresSubscription: false,
        premiumFeatures: [],
        accessLevel: 'free',
      };

      // 8. Inserir na coleção principal dentro de uma transação
      const client = await clientPromise;
      const session = client.startSession();

      let result: ConversionResult;

      try {
        await session.withTransaction(async () => {
          // Inserir música convertida
          await musicsCollection.insertOne(convertedMusic, { session });

          // Atualizar status da música original para indicar conversão
          await userMusicsCollection.updateOne(
            { songId },
            {
              $set: {
                convertedToSystem: true,
                convertedAt: new Date(),
                conversionTargetId: systemMusicId,
                status: 'converted',
                updatedAt: new Date(),
              },
            },
            { session }
          );

          // Atualizar estatísticas do criador original
          if (originalMusic.creatorEmail) {
            await getUsersCollection().then(collection =>
              collection.updateOne(
                { email: originalMusic.creatorEmail },
                {
                  $inc: { convertedMusicCount: 1 },
                  $push: {
                    convertedMusicHistory: {
                      originalSongId: originalMusic.songId,
                      systemMusicId,
                      convertedAt: new Date(),
                      byAdmin: adminEmail,
                      reason: conversionReason || 'admin_conversion',
                    },
                  },
                },
                { session }
              )
            );
          }
        });

        await SecurityValidationService.logConversionAudit(
          adminEmail,
          songId,
          systemMusicId,
          conversionReason || 'admin_conversion',
          securityValidation,
          pentestObjective
        );

        result = {
          success: true,
          message: 'Music successfully converted to system music',
          convertedMusic: {
            songId: originalMusic.songId,
            originalUserId:
              originalMusic.userId || originalMusic.creatorEmail || '',
            systemMusicId,
            conversionDate: new Date(),
          },
        };
      } finally {
        await session.endSession();
      }

      return result;
    } catch (error) {
      console.error('Error converting user music to system music:', error);
      return {
        success: false,
        message: 'Failed to convert music',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Valida se uma música atende aos critérios de conversão
   */
  static async validateConversionEligibility(
    songId: string
  ): Promise<ValidationResult> {
    try {
      const userMusicsCollection = await getUserMusicsCollection();
      const music = (await userMusicsCollection.findOne({
        songId,
      })) as UserMusic | null;

      if (!music) {
        return {
          isValid: false,
          errors: ['Music not found'],
          warnings: [],
        };
      }

      const errors: string[] = [];
      const warnings: string[] = [];

      // Verificar se a música é pública
      if (!music.isPublic) {
        errors.push('Music must be public to be eligible for conversion');
      }

      // Verificar se a música foi processada
      if (!music.isProcessed) {
        errors.push('Music must be fully processed before conversion');
      }

      // Verificar se tem dados suficientes
      if (!music.musicUrl || !music.jsonUrl) {
        errors.push('Music must have complete audio and note data');
      }

      // Verificar se tem algum play count mínimo (opcional, configurável)
      if ((music.playCount || 0) < 10) {
        // Padrão: 10 plays mínimos
        warnings.push(
          'Music has low play count, may not be suitable for system inclusion'
        );
      }

      // Verificar se tem pontuação média razoável
      if (music.averageScore && music.averageScore < 1000) {
        // Padrão: 1000 pts mínimos
        warnings.push(
          'Music has low average score, may not be suitable for system inclusion'
        );
      }

      return {
        isValid: errors.length === 0,
        errors,
        warnings,
      };
    } catch (error) {
      console.error('Error validating music eligibility:', error);
      return {
        isValid: false,
        errors: ['Internal validation error'],
        warnings: [],
      };
    }
  }

  /**
   * Obtém músicas elegíveis para conversão
   */
  static async getEligibleUserMusics(
    criteria: ConversionCriteria = {}
  ): Promise<UserMusic[]> {
    try {
      const userMusicsCollection = await getUserMusicsCollection();
      const query: any = {
        isPublic: criteria.isPublic !== undefined ? criteria.isPublic : true,
      };

      if (criteria.minPlays) {
        query.playCount = { $gte: criteria.minPlays };
      }

      if (criteria.minRating) {
        query.averageScore = { $gte: criteria.minRating };
      }

      if (criteria.dateRange) {
        query.createdAt = {
          $gte: criteria.dateRange.start,
          $lte: criteria.dateRange.end,
        };
      }

      const musics = (await userMusicsCollection
        .find(query)
        .sort({ createdAt: -1 })
        .limit(50)
        .toArray()) as UserMusic[];

      return musics;
    } catch (error) {
      console.error('Error getting eligible user musics:', error);
      return [];
    }
  }

  /**
   * Reverte uma conversão de música (caso de erro)
   */
  static async revertMusicConversion(
    adminEmail: string,
    systemMusicId: string
  ): Promise<ConversionResult> {
    try {
      // Validar permissões
      const hasPermission =
        await SecurityValidationService.validateAdminPermissions(adminEmail);
      if (!hasPermission) {
        return {
          success: false,
          message:
            'Permission denied: Insufficient privileges for reverting conversion',
          error: 'INSUFFICIENT_PRIVILEGES',
        };
      }

      const musicsCollection = await getMusicsCollection();
      const userMusicsCollection = await getUserMusicsCollection();

      // Encontrar música convertida
      const convertedMusic = await musicsCollection.findOne({
        songId: systemMusicId,
        convertedFromUserMusic: true,
      });

      if (!convertedMusic) {
        return {
          success: false,
          message: 'Converted music not found or not eligible for revert',
          error: 'MUSIC_NOT_CONVERTED',
        };
      }

      const originalSongId = (convertedMusic as any).originalSongId;
      if (!originalSongId) {
        return {
          success: false,
          message: 'Original song ID not found',
          error: 'ORIGINAL_ID_MISSING',
        };
      }

      // Remover música do sistema principal
      await musicsCollection.deleteOne({ songId: systemMusicId });

      // Reverter status da música original
      await userMusicsCollection.updateOne(
        { songId: originalSongId },
        {
          $unset: {
            convertedToSystem: '',
            convertedAt: '',
            conversionTargetId: '',
          },
          $set: {
            status: 'active',
            updatedAt: new Date(),
          },
        }
      );

      return {
        success: true,
        message: 'Music conversion successfully reverted',
      };
    } catch (error) {
      console.error('Error reverting music conversion:', error);
      return {
        success: false,
        message: 'Failed to revert music conversion',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Obtém estatísticas de conversão para um criador específico
   */
  static async getCreatorConversionStats(creatorEmail: string) {
    try {
      const userMusicsCollection = await getUserMusicsCollection();

      const stats = await userMusicsCollection
        .aggregate([
          {
            $match: {
              creatorEmail,
            },
          },
          {
            $group: {
              _id: '$status',
              count: { $sum: 1 },
              totalPlays: { $sum: { $ifNull: ['$playCount', 0] } },
              avgScore: { $avg: { $ifNull: ['$averageScore', 0] } },
            },
          },
        ])
        .toArray();

      const convertedCount = await userMusicsCollection.countDocuments({
        creatorEmail,
        convertedToSystem: true,
      });

      return {
        totalCreated: stats.reduce((sum, item) => sum + item.count, 0),
        convertedCount,
        byStatus: stats.reduce(
          (acc, item) => {
            acc[item._id] = item;
            return acc;
          },
          {} as Record<string, any>
        ),
      };
    } catch (error) {
      console.error('Error getting creator conversion stats:', error);
      return null;
    }
  }

  /**
   * Obtém a árvore de arquivos para seleção
   */
  static async getFileTree(basePath: string = 'preprocessor/musics') {
    const absolutePath = path.resolve(process.cwd(), basePath);

    if (!fs.existsSync(absolutePath)) {
      return [];
    }

    const buildTree = (dir: string): any[] => {
      const files = fs.readdirSync(dir);
      return files.map((file: string) => {
        const fullPath = path.join(dir, file);
        const stats = fs.statSync(fullPath);
        const relativePath = path.relative(absolutePath, fullPath);

        if (stats.isDirectory()) {
          return {
            name: file,
            path: relativePath,
            type: 'directory',
            children: buildTree(fullPath),
          };
        } else {
          return {
            name: file,
            path: relativePath,
            type: 'file',
            size: stats.size,
          };
        }
      });
    };

    return buildTree(absolutePath);
  }
}
