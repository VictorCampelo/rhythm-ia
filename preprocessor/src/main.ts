import fs from "fs";
import fsp from "fs/promises";
import path from "path";
import { spawnSync } from "child_process";
import wav from "node-wav";
import { glob } from "glob";
import { GameState } from "./lib/game-state";
import type { ClickablePoint } from "./lib/shared/types";
import { detectOnsets } from "./lib/audio/onset-detector";
import ffmpeg from "ffmpeg-static";

// Paths relative to the main project root, from within the 'preprocessor' folder
const projectRoot = path.join(process.cwd(), "..");
const musicDir = path.join(projectRoot, "public", "musics");
const outputDir = path.join(projectRoot, "public");
const outputFile = path.join(outputDir, "preloaded-music-data.json");
const tempDir = path.join(process.cwd(), "temp"); // Temp dir inside 'preprocessor'

if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir);
}

const PRELOADED_MUSIC_DIR = path.join(__dirname, "../../public/musics");

async function processMusicFile(
  filePath: string,
  isMobile: boolean
): Promise<ClickablePoint[]> {
  const fileName = path.basename(filePath);

  const tempDir = path.join(__dirname, "temp_processing");
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir);
  }

  const tempWavPath = path.join(tempDir, `${fileName}.wav`);

  try {
    if (!ffmpeg) {
      throw new Error("ffmpeg binary not found");
    }

    const ffmpegProcess = spawnSync(ffmpeg, [
      "-i",
      filePath,
      "-ac",
      "1",
      "-ar",
      "44100",
      "-y",
      tempWavPath,
    ]);

    if (ffmpegProcess.error) throw ffmpegProcess.error;
    if (ffmpegProcess.status !== 0) {
      console.error(`ffmpeg stderr: ${ffmpegProcess.stderr.toString()}`);
      throw new Error("ffmpeg conversion failed");
    }

    const buffer = fs.readFileSync(tempWavPath);
    const decoded = wav.decode(buffer);
    const channelData = decoded.channelData[0];
    const sampleRate = decoded.sampleRate;

    // Limpeza do arquivo .wav temporário
    if (fs.existsSync(tempWavPath)) {
      fs.unlinkSync(tempWavPath);
    }

    const onsets = detectOnsets(channelData, sampleRate);

    const gameState = new GameState(onsets, isMobile);

    const points = gameState.getPoints();

    return points;
  } catch (error) {
    console.error(`Failed to process ${fileName}:`, error);
    return [];
  }
}

async function main() {
  try {
    const musicFiles = await glob(path.join(PRELOADED_MUSIC_DIR, "*.mp3"));

    if (musicFiles.length === 0) {
      return;
    }

    for (const filePath of musicFiles) {
      const musicFile = path.basename(filePath);

      const preloadedData: {
        desktop: ClickablePoint[];
        mobile: ClickablePoint[];
      } = {
        desktop: [],
        mobile: [],
      };

      preloadedData.desktop = await processMusicFile(filePath, false);

      preloadedData.mobile = await processMusicFile(filePath, true);

      const outputFileName = musicFile.replace(".mp3", ".json");
      const outputFilePath = path.join(PRELOADED_MUSIC_DIR, outputFileName);

      await fsp.writeFile(
        outputFilePath,
        JSON.stringify(preloadedData, null, 2)
      );
    }
  } catch (error) {
    console.error("Error during music preprocessing:", error);
    process.exit(1);
  }
}

main();
