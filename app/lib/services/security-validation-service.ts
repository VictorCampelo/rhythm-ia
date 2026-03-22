import {
  getMusicsCollection,
  getUserMusicsCollection,
  getUsersCollection,
  getConversionAuditsCollection,
} from '../database/collections';
import { UserMusic } from '../types/collections';

export interface SecurityValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  riskLevel: 'low' | 'medium' | 'high';
}

export interface MusicSecurityCheck {
  contentPolicyCompliance: boolean;
  audioQuality: boolean;
  metadataIntegrity: boolean;
  copyrightIssues: boolean;
  technicalSpecifications: boolean;
}

export class SecurityValidationService {
  /**
   * Valida a segurança de uma música antes da conversão
   */
  static async validateMusicForConversion(
    songId: string,
    pentestObjective?: string
  ): Promise<SecurityValidationResult> {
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
          riskLevel: 'high',
        };
      }

      const errors: string[] = [];
      const warnings: string[] = [];

      // Verificar políticas de conteúdo
      const contentCheck = await this.checkContentPolicy(music);
      if (!contentCheck.compliant) {
        errors.push(...contentCheck.reasons);
      }

      // Verificar qualidade de áudio
      const audioCheck = await this.checkAudioQuality(music);
      if (!audioCheck.valid) {
        errors.push(...audioCheck.issues);
      }

      // Verificar integridade de metadados
      const metadataCheck = await this.checkMetadataIntegrity(music);
      if (!metadataCheck.valid) {
        errors.push(...metadataCheck.issues);
      }

      // Verificar direitos autorais
      const copyrightCheck = await this.checkCopyrightIssues(music);
      if (!copyrightCheck.compliant) {
        errors.push(...copyrightCheck.issues);
      }

      // Verificar especificações técnicas
      const techCheck = await this.checkTechnicalSpecifications(music);
      if (!techCheck.compliant) {
        warnings.push(...techCheck.issues);
      }

      // Calcular nível de risco
      const totalErrors = errors.length;
      const totalWarnings = warnings.length;

      let riskLevel: 'low' | 'medium' | 'high' = 'low';
      if (totalErrors > 3 || (totalErrors > 1 && totalWarnings > 2)) {
        riskLevel = 'high';
      } else if (totalErrors > 0 || totalWarnings > 3) {
        riskLevel = 'medium';
      }

      // Incorporar o objetivo do pentest na validação se fornecido
      if (pentestObjective) {
        warnings.push(
          `Validation performed with objective: ${pentestObjective}`
        );
        // Aqui poderiam ser adicionadas verificações específicas baseadas no objetivo
        if (pentestObjective.toLowerCase().includes('copyright')) {
          const copyrightCheck = await this.checkCopyrightIssues(music);
          if (!copyrightCheck.compliant) {
            errors.push(
              'CRITICAL: Pentest objective failed: Copyright violations found.'
            );
          }
        }
      }

      return {
        isValid: errors.length === 0,
        errors,
        warnings,
        riskLevel,
      };
    } catch (error) {
      console.error('Error validating music security:', error);
      return {
        isValid: false,
        errors: ['Internal validation error'],
        warnings: [],
        riskLevel: 'high',
      };
    }
  }

  /**
   * Verifica conformidade com políticas de conteúdo
   */
  private static async checkContentPolicy(
    music: UserMusic
  ): Promise<{ compliant: boolean; reasons: string[] }> {
    const reasons: string[] = [];

    // Verificar palavras-chave proibidas no título/artista/gênero
    const prohibitedKeywords = [
      'explicit',
      'nsfw',
      'adult',
      'porn',
      'sex',
      'violence',
      'hate',
      'discrimination',
    ];

    const textToCheck = [
      music.title.toLowerCase(),
      music.artist.toLowerCase(),
      music.genre.toLowerCase(),
      ...(music.tags || []).map(tag => tag.toLowerCase()),
    ].join(' ');

    for (const keyword of prohibitedKeywords) {
      if (textToCheck.includes(keyword)) {
        reasons.push(`Prohibited keyword found: ${keyword}`);
      }
    }

    return {
      compliant: reasons.length === 0,
      reasons,
    };
  }

  /**
   * Verifica qualidade de áudio
   */
  private static async checkAudioQuality(
    music: UserMusic
  ): Promise<{ valid: boolean; issues: string[] }> {
    const issues: string[] = [];

    // Verificar se os URLs são válidos
    if (!music.musicUrl || !music.jsonUrl) {
      issues.push('Missing required audio or JSON files');
    }

    // Verificar extensões de arquivo
    if (music.musicUrl) {
      const validAudioExtensions = ['.mp3', '.wav', '.ogg', '.m4a'];
      const ext = music.musicUrl
        .substring(music.musicUrl.lastIndexOf('.'))
        .toLowerCase();
      if (!validAudioExtensions.includes(ext)) {
        issues.push(`Invalid audio file extension: ${ext}`);
      }
    }

    if (music.jsonUrl) {
      const ext = music.jsonUrl
        .substring(music.jsonUrl.lastIndexOf('.'))
        .toLowerCase();
      if (ext !== '.json') {
        issues.push(`Invalid JSON file extension: ${ext}`);
      }
    }

    // Verificar tamanho de arquivo razoável (simulado - em produção seria necessário baixar e verificar)
    // Aqui estamos apenas verificando se parece razoável pelo tamanho do URL
    if (music.musicUrl && music.musicUrl.length > 500) {
      issues.push('Audio URL appears suspiciously long');
    }

    return {
      valid: issues.length === 0,
      issues,
    };
  }

  /**
   * Verifica integridade de metadados
   */
  private static async checkMetadataIntegrity(
    music: UserMusic
  ): Promise<{ valid: boolean; issues: string[] }> {
    const issues: string[] = [];

    // Verificar campos obrigatórios
    if (!music.title || music.title.trim().length === 0) {
      issues.push('Missing or empty title');
    }

    if (!music.artist || music.artist.trim().length === 0) {
      issues.push('Missing or empty artist');
    }

    if (!music.genre || music.genre.trim().length === 0) {
      issues.push('Missing or empty genre');
    }

    // Verificar comprimento razoável dos campos
    if (music.title && music.title.length > 100) {
      issues.push('Title too long');
    }

    if (music.artist && music.artist.length > 100) {
      issues.push('Artist name too long');
    }

    if (music.genre && music.genre.length > 50) {
      issues.push('Genre too long');
    }

    return {
      valid: issues.length === 0,
      issues,
    };
  }

  /**
   * Verifica problemas de direitos autorais
   */
  private static async checkCopyrightIssues(
    music: UserMusic
  ): Promise<{ compliant: boolean; issues: string[] }> {
    const issues: string[] = [];

    // Em produção, isto seria conectado a um serviço de detecção de direitos autorais
    // Por enquanto, fazemos verificações básicas

    // Verificar se o nome do artista coincide com artistas conhecidos
    const knownArtists = [
      'beatles',
      'rolling stones',
      'queen',
      'pink floyd',
      'led zeppelin',
      'michael jackson',
      'madonna',
      'prince',
      'david bowie',
      'john lennon',
      'the who',
      'deep purple',
      'black sabbath',
      'ac/dc',
      'guns n roses',
      'nirvana',
      'pearl jam',
      'soundgarden',
      'alice in chains',
      'stone temple pilots',
    ];

    const artistLower = music.artist.toLowerCase();
    for (const knownArtist of knownArtists) {
      if (artistLower.includes(knownArtist)) {
        issues.push(
          `Potential copyright issue: Artist name matches known copyrighted artist: ${knownArtist}`
        );
      }
    }

    // Verificar se o título coincide com músicas conhecidas
    const knownSongs = [
      'yesterday',
      'hey jude',
      'stairway to heaven',
      'bohemian rhapsody',
      'smells like teen spirit',
      'wonderwall',
      'hotel california',
      'sweet child o mine',
      'purple haze',
      'like a rolling stone',
      'imagine',
      'my way',
      'over the rainbow',
    ];

    const titleLower = music.title.toLowerCase();
    for (const knownSong of knownSongs) {
      if (titleLower.includes(knownSong)) {
        issues.push(
          `Potential copyright issue: Title matches known copyrighted song: ${knownSong}`
        );
      }
    }

    return {
      compliant: issues.length === 0,
      issues,
    };
  }

  /**
   * Verifica especificações técnicas
   */
  private static async checkTechnicalSpecifications(
    music: UserMusic
  ): Promise<{ compliant: boolean; issues: string[] }> {
    const issues: string[] = [];

    // Verificar se BPM está em faixa razoável
    if (music.bpm && (music.bpm < 40 || music.bpm > 240)) {
      issues.push(`BPM out of normal range: ${music.bpm} (should be 40-240)`);
    }

    // Verificar duração razoável
    if (music.duration && (music.duration < 10 || music.duration > 7200)) {
      // Menos de 10s ou mais de 2h
      issues.push(
        `Duration out of normal range: ${music.duration}s (should be 10s-2h)`
      );
    }

    return {
      compliant: issues.length === 0,
      issues,
    };
  }

  /**
   * Valida permissões de administrador para conversão
   */
  static async validateAdminPermissions(adminEmail: string): Promise<boolean> {
    try {
      const usersCollection = await getUsersCollection();
      const adminUser = await usersCollection.findOne({
        email: adminEmail,
        role: { $in: ['admin', 'moderator', 'curator'] },
      });

      return !!adminUser;
    } catch (error) {
      console.error('Error validating admin permissions:', error);
      return false;
    }
  }

  /**
   * Registra auditoria de conversão
   */
  static async logConversionAudit(
    adminEmail: string,
    originalSongId: string,
    newSongId: string,
    conversionReason: string,
    validationResult: SecurityValidationResult,
    pentestObjective?: string
  ) {
    try {
      const auditCollection = await getConversionAuditsCollection();
      await auditCollection.insertOne({
        adminEmail,
        originalSongId,
        systemMusicId: newSongId,
        conversionReason,
        pentestObjective,
        validationResult,
        timestamp: new Date(),
      });

      console.log('Conversion audit logged successfully');
    } catch (error) {
      console.error('Error logging conversion audit:', error);
    }
  }

  /**
   * Verifica se uma música já foi convertida anteriormente
   */
  static async checkDuplicateConversion(
    originalSongId: string
  ): Promise<boolean> {
    try {
      const musicsCollection = await getMusicsCollection();
      const existing = await musicsCollection.findOne({
        originalSongId,
        convertedFromUserMusic: true,
      });

      return !!existing;
    } catch (error) {
      console.error('Error checking duplicate conversion:', error);
      return false;
    }
  }

  /**
   * Verifica limites de conversão para prevenir abuso
   */
  static async checkConversionRateLimits(
    adminEmail: string,
    timeWindowHours: number = 24
  ): Promise<boolean> {
    try {
      const auditCollection = await getConversionAuditsCollection();
      const startTime = new Date();
      startTime.setHours(startTime.getHours() - timeWindowHours);

      // Limite de 50 conversões por 24 horas para cada administrador
      const recentConversions = await auditCollection.countDocuments({
        adminEmail,
        timestamp: { $gte: startTime },
      });

      return recentConversions < 50;
    } catch (error) {
      console.error('Error checking conversion rate limits:', error);
      return false; // Falha segura: bloqueia se houver erro
    }
  }
}
