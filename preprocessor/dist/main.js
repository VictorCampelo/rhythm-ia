"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const promises_1 = __importDefault(require("fs/promises"));
const path_1 = __importDefault(require("path"));
const child_process_1 = require("child_process");
const node_wav_1 = __importDefault(require("node-wav"));
const glob_1 = require("glob");
const ffmpeg_static_1 = __importDefault(require("ffmpeg-static"));
const onset_detector_1 = require("./lib/audio-processing/onset-detector");
const game_state_1 = require("./lib/game-processing/game-state");
const tempDir = path_1.default.join(process.cwd(), "temp");
if (!fs_1.default.existsSync(tempDir)) {
    fs_1.default.mkdirSync(tempDir);
}
const PRELOADED_MUSIC_DIR = path_1.default.join(__dirname, "../musics");
const DIFFICULTIES = ["easy", "medium", "hard"];
async function processMusicFile(filePath, isMobile, difficulty) {
    const fileName = path_1.default.basename(filePath);
    const tempDir = path_1.default.join(__dirname, "temp_processing");
    if (!fs_1.default.existsSync(tempDir)) {
        fs_1.default.mkdirSync(tempDir);
    }
    const tempWavPath = path_1.default.join(tempDir, `${fileName}.wav`);
    try {
        if (!ffmpeg_static_1.default) {
            throw new Error("ffmpeg binary not found");
        }
        const ffmpegProcess = (0, child_process_1.spawnSync)(ffmpeg_static_1.default, [
            "-i",
            filePath,
            "-ac",
            "1",
            "-ar",
            "44100",
            "-y",
            tempWavPath,
        ]);
        if (ffmpegProcess.error)
            throw ffmpegProcess.error;
        if (ffmpegProcess.status !== 0) {
            console.error(`ffmpeg stderr: ${ffmpegProcess.stderr.toString()}`);
            throw new Error("ffmpeg conversion failed");
        }
        const buffer = fs_1.default.readFileSync(tempWavPath);
        const decoded = node_wav_1.default.decode(buffer);
        const channelData = decoded.channelData[0];
        const sampleRate = decoded.sampleRate;
        if (fs_1.default.existsSync(tempWavPath)) {
            fs_1.default.unlinkSync(tempWavPath);
        }
        const onsets = (0, onset_detector_1.detectOnsets)(channelData, sampleRate, difficulty);
        const gameState = new game_state_1.GameState(onsets, isMobile, difficulty);
        return gameState.getPoints();
    }
    catch (error) {
        console.error(`Failed to process ${fileName} for difficulty ${difficulty}:`, error);
        return [];
    }
}
async function main() {
    try {
        const musicFiles = await (0, glob_1.glob)(path_1.default.join(PRELOADED_MUSIC_DIR, "*.mp3"));
        if (musicFiles.length === 0) {
            console.log("No music files found in", PRELOADED_MUSIC_DIR);
            return;
        }
        console.log(`Found ${musicFiles.length} music files. Processing for all difficulties...`);
        for (const filePath of musicFiles) {
            const musicFile = path_1.default.basename(filePath);
            console.log(`Processing ${musicFile}...`);
            for (const difficulty of DIFFICULTIES) {
                console.log(`  Generating ${difficulty} difficulty...`);
                const preloadedData = {
                    desktop: [],
                    mobile: [],
                };
                preloadedData.desktop = await processMusicFile(filePath, false, difficulty);
                preloadedData.mobile = await processMusicFile(filePath, true, difficulty);
                const outputFileName = musicFile.replace(".mp3", `-${difficulty}.json`);
                const outputFilePath = path_1.default.join(PRELOADED_MUSIC_DIR, outputFileName);
                await promises_1.default.writeFile(outputFilePath, JSON.stringify(preloadedData, null, 2));
                console.log(`    Generated ${outputFileName} with ${preloadedData.desktop.length} desktop and ${preloadedData.mobile.length} mobile points`);
            }
        }
        console.log("Music preprocessing completed successfully!");
    }
    catch (error) {
        console.error("Error during music preprocessing:", error);
        process.exit(1);
    }
}
main();
