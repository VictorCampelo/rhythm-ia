import fs from "fs"
import fsp from "fs/promises"
import path from "path"
import { spawnSync } from 'child_process';
import wav from 'node-wav';
import { glob } from 'glob';
import { GameState } from "./lib/game-state";
import type { ClickablePoint } from "./lib/shared/types";
import { detectOnsets } from "./lib/audio/onset-detector";
import ffmpeg from 'ffmpeg-static';

// Paths relative to the main project root, from within the 'preprocessor' folder
const projectRoot = path.join(process.cwd(), '..');
const musicDir = path.join(projectRoot, 'public', 'musics');
const outputDir = path.join(projectRoot, 'public');
const outputFile = path.join(outputDir, 'preloaded-music-data.json');
const tempDir = path.join(process.cwd(), 'temp'); // Temp dir inside 'preprocessor'

if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir);
}

const PRELOADED_MUSIC_DIR = path.join(__dirname, "../../public/musics")

async function processMusicFile(filePath: string, isMobile: boolean): Promise<ClickablePoint[]> {
    const fileName = path.basename(filePath);
    console.log(`Processing ${fileName}...`);

    const tempDir = path.join(__dirname, "temp_processing")
    if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir)
    }

    const tempWavPath = path.join(tempDir, `${fileName}.wav`)

    try {
        if (!ffmpeg) {
            throw new Error("ffmpeg binary not found");
        }

        const ffmpegProcess = spawnSync(ffmpeg, [
            '-i', filePath,
            '-ac', '1',
            '-ar', '44100',
            '-y',
            tempWavPath
        ]);

        if (ffmpegProcess.error) throw ffmpegProcess.error;
        if (ffmpegProcess.status !== 0) {
            console.error(`ffmpeg stderr: ${ffmpegProcess.stderr.toString()}`);
            throw new Error('ffmpeg conversion failed');
        }

        const buffer = fs.readFileSync(tempWavPath)
        const decoded = wav.decode(buffer)
        const channelData = decoded.channelData[0]
        const sampleRate = decoded.sampleRate

        // Limpeza do arquivo .wav temporário
        if (fs.existsSync(tempWavPath)) {
            fs.unlinkSync(tempWavPath)
        }

        console.log("Detecting onsets...")
        const onsets = detectOnsets(channelData, sampleRate)

        console.log("Generating game states...")
        const gameState = new GameState(onsets, isMobile)

        const points = gameState.getPoints();

        console.log(`Successfully processed ${fileName}`);
        return points;
    } catch (error) {
        console.error(`Failed to process ${fileName}:`, error);
        return [];
    }
}

async function main() {
    try {
        const musicFiles = await glob(path.join(PRELOADED_MUSIC_DIR, "*.mp3"))

        if (musicFiles.length === 0) {
            console.log("No MP3 files found in the preloaded music directory. Skipping.")
            return
        }

        console.log(`Found ${musicFiles.length} music file(s) to process.`)

        for (const filePath of musicFiles) {
            const musicFile = path.basename(filePath)
            console.log(`\nProcessing ${musicFile}...`)

            const preloadedData: {
                desktop: ClickablePoint[]
                mobile: ClickablePoint[]
            } = {
                desktop: [],
                mobile: [],
            }

            console.log("Generating desktop data...")
            preloadedData.desktop = await processMusicFile(filePath, false)

            console.log("Generating mobile data...")
            preloadedData.mobile = await processMusicFile(filePath, true)

            const outputFileName = musicFile.replace(".mp3", ".json")
            const outputFilePath = path.join(PRELOADED_MUSIC_DIR, outputFileName)

            await fsp.writeFile(outputFilePath, JSON.stringify(preloadedData, null, 2))
            console.log(`Successfully generated preloaded data for ${musicFile} at ${outputFilePath}`)
        }

        console.log("\nAll music files processed successfully!")
    } catch (error) {
        console.error("Error during music preprocessing:", error)
        process.exit(1)
    }
}

main()
