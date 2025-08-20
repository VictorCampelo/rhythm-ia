import fs from 'fs';
import fsp from 'fs/promises';
import path from 'path';
import { spawnSync } from 'child_process';
import wav from 'node-wav';
import { glob } from 'glob';
import ffmpeg from 'ffmpeg-static';
import { ClickablePoint, Difficulty } from './lib/types/game-canvas-types';
import { detectOnsets } from './lib/audio-processing/onset-detector';
import { GameState } from './lib/game-processing/game-state';

const tempDir = path.join(process.cwd(), 'temp');

if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir);
}

const PRELOADED_MUSIC_DIR = path.join(__dirname, '../musics');

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard'];

async function processMusicFile(
  filePath: string,
  isMobile: boolean,
  difficulty: Difficulty
): Promise<ClickablePoint[]> {
  const fileName = path.basename(filePath);

  const tempDir = path.join(__dirname, 'temp_processing');
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir);
  }

  const tempWavPath = path.join(tempDir, `${fileName}.wav`);

  try {
    if (!ffmpeg) {
      throw new Error('ffmpeg binary not found');
    }

    const ffmpegProcess = spawnSync(ffmpeg, [
      '-i',
      filePath,
      '-ac',
      '1',
      '-ar',
      '44100',
      '-y',
      tempWavPath,
    ]);

    if (ffmpegProcess.error) throw ffmpegProcess.error;
    if (ffmpegProcess.status !== 0) {
      console.error(`ffmpeg stderr: ${ffmpegProcess.stderr.toString()}`);
      throw new Error('ffmpeg conversion failed');
    }

    const buffer = fs.readFileSync(tempWavPath);
    const decoded = wav.decode(buffer);
    const channelData = decoded.channelData[0];
    const sampleRate = decoded.sampleRate;

    if (fs.existsSync(tempWavPath)) {
      fs.unlinkSync(tempWavPath);
    }

    const onsets = detectOnsets(channelData, sampleRate, difficulty);

    const gameState = new GameState(onsets, isMobile, difficulty);

    return gameState.getPoints();
  } catch (error) {
    console.error(
      `Failed to process ${fileName} for difficulty ${difficulty}:`,
      error
    );
    return [];
  }
}

async function main() {
  try {
    const musicFiles = await glob(path.join(PRELOADED_MUSIC_DIR, '*.mp3'));

    if (musicFiles.length === 0) {
      console.log('No music files found in', PRELOADED_MUSIC_DIR);
      return;
    }

    console.log(
      `Found ${musicFiles.length} music files. Processing for all difficulties...`
    );

    for (const filePath of musicFiles) {
      const musicFile = path.basename(filePath);
      console.log(`Processing ${musicFile}...`);

      for (const difficulty of DIFFICULTIES) {
        console.log(`  Generating ${difficulty} difficulty...`);

        const preloadedData: {
          desktop: ClickablePoint[];
          mobile: ClickablePoint[];
        } = {
          desktop: [],
          mobile: [],
        };

        preloadedData.desktop = await processMusicFile(
          filePath,
          false,
          difficulty
        );
        preloadedData.mobile = await processMusicFile(
          filePath,
          true,
          difficulty
        );

        const outputFileName = musicFile.replace('.mp3', `-${difficulty}.json`);
        const outputFilePath = path.join(PRELOADED_MUSIC_DIR, outputFileName);

        await fsp.writeFile(
          outputFilePath,
          JSON.stringify(preloadedData, null, 2)
        );

        console.log(
          `    Generated ${outputFileName} with ${preloadedData.desktop.length} desktop and ${preloadedData.mobile.length} mobile points`
        );
      }
    }

    console.log('Music preprocessing completed successfully!');
  } catch (error) {
    console.error('Error during music preprocessing:', error);
    process.exit(1);
  }
}

main();
