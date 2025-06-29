"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Upload, Play, Pause, RotateCcw, Smartphone, Music, Target, Zap, Eye } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import GameCanvas from "./components/game-canvas"
import { AudioProcessor } from "./lib/audio-processor"
import { GameState } from "./lib/game-state"
import { MusicPlayer } from "./lib/music-player"

const PRELOADED_SONGS = [
  {
    name: "Funky Giraffe - Are You Ready for Me Baby",
    artist: "Funky Giraffe",
    title: "Are You Ready for Me Baby",
  },
  { name: "Gil Felix - Abraços e Beijo", artist: "Gil Felix", title: "Abraços e Beijo" },
  { name: "Ikoliks - Break It Down", artist: "Ikoliks", title: "Break It Down" },
  {
    name: "Itamar Haluts - Black Hole Blues",
    artist: "Itamar Haluts",
    title: "Black Hole Blues",
  },
  { name: "MooveKa - Time to Move", artist: "MooveKa", title: "Time to Move" },
  { name: "Noa Mazar - Sweatshirts", artist: "Noa Mazar", title: "Sweatshirts" },
  { name: "Skygaze - Kissing the Moon", artist: "Skygaze", title: "Kissing the Moon" },
  { name: "WEARETHEGOOD - Bad Girls", artist: "WEARETHEGOOD", title: "Bad Girls" },
]

export default function RhythmGame() {
  const [gameState, setGameState] = useState<"menu" | "loading" | "countdown" | "playing" | "paused" | "finished">("menu")
  const [audioFile, setAudioFile] = useState<File | null>(null)
  const [loadingProgress, setLoadingProgress] = useState(0)
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [maxCombo, setMaxCombo] = useState(0)
  const [accuracy, setAccuracy] = useState(100)
  const [isMobile, setIsMobile] = useState(false)
  const [hasMounted, setHasMounted] = useState(false)
  const [analysisInfo, setAnalysisInfo] = useState<string>("")
  const [countdown, setCountdown] = useState(3)

  const audioProcessorRef = useRef<AudioProcessor | null>(null)
  const gameStateRef = useRef<GameState | null>(null)
  const musicPlayerRef = useRef<MusicPlayer | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    setHasMounted(true)
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768 || "ontouchstart" in window)
    }

    checkMobile()
    window.addEventListener("resize", checkMobile)

    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file && file.type.startsWith("audio/")) {
      setAudioFile(file)
    } else {
      setAudioFile(null)
    }
  }

  const startUploadedGame = async () => {
    if (!audioFile) return

    setGameState("loading")
    setLoadingProgress(0)

    try {
      audioProcessorRef.current = new AudioProcessor()
      const onsetData = await audioProcessorRef.current.processAudio(audioFile, (progress) => {
        setLoadingProgress(progress)
      })

      const totalNotes = onsetData.length
      setAnalysisInfo(`${totalNotes} notas encontradas. Preparando...`)

      gameStateRef.current = new GameState(onsetData, isMobile)
      gameStateRef.current.onScoreUpdate = (newScore, newCombo, newAccuracy) => {
        setScore(newScore)
        setCombo(newCombo)
        setMaxCombo((prevMax) => Math.max(prevMax, newCombo))
        setAccuracy(newAccuracy)
      }

      musicPlayerRef.current = new MusicPlayer(audioFile)
      await musicPlayerRef.current.load()
      setLoadingProgress(100)

      // Start Countdown
      setGameState("countdown")
      let count = 3
      setCountdown(count)
      const countdownInterval = setInterval(() => {
        count--
        setCountdown(count)
        if (count === 0) {
          clearInterval(countdownInterval)
          // Use an async IIFE to handle the async play method
          ;(async () => {
            if (musicPlayerRef.current) {
              await musicPlayerRef.current.play()
              setGameState("playing")
            }
          })()
        }
      }, 1000)
    } catch (error) {
      console.error("Error starting uploaded game:", error)
      setGameState("menu")
    }
  }

  const startPreloadedGame = async (songName: string) => {
    setGameState("loading")
    setLoadingProgress(0) // Reset progress

    try {
      // 1. Fetch the pre-processed data
      setAnalysisInfo(`Loading ${songName}...`)
      const response = await fetch(`/musics/${songName}.json`)
      if (!response.ok) {
        throw new Error(`Failed to load music data for ${songName}`)
      }
      const data = await response.json()
      setLoadingProgress(50) // Simulate progress

      // 2. Initialize GameState
      const noteData = isMobile ? data.mobile : data.desktop
      gameStateRef.current = new GameState(noteData, isMobile)
      gameStateRef.current.onScoreUpdate = (newScore, newCombo, newAccuracy) => {
        setScore(newScore)
        setCombo(newCombo)
        setMaxCombo((prevMax) => Math.max(prevMax, newCombo))
        setAccuracy(newAccuracy)
      }

      const totalNotes = noteData.length
      setAnalysisInfo(`${totalNotes} notes loaded for ${songName}`)

      // 3. Initialize MusicPlayer
      const audioUrl = `/musics/${songName}.mp3`
      musicPlayerRef.current = new MusicPlayer(audioUrl)
      await musicPlayerRef.current.load()
      setLoadingProgress(100)

      // 4. Start countdown
      setGameState("countdown")
      let count = 3
      setCountdown(count)
      const countdownInterval = setInterval(() => {
        count--
        setCountdown(count)
        if (count === 0) {
          clearInterval(countdownInterval)
          // Use an async IIFE to handle the async play method
          ;(async () => {
            if (musicPlayerRef.current) {
              await musicPlayerRef.current.play()
              setGameState("playing")
            }
          })()
        }
      }, 1000)
    } catch (error) {
      console.error("Error starting preloaded game:", error)
      setAnalysisInfo(`Error: ${error instanceof Error ? error.message : "Unknown error"}`)
      setGameState("menu") // Go back to menu on error
    }
  }

  const togglePause = () => {
    if (!musicPlayerRef.current || !gameStateRef.current || gameState === "finished") return

    if (gameState === "playing") {
      musicPlayerRef.current.pause()
      gameStateRef.current.pause()
      setGameState("paused")
    } else if (gameState === "paused") {
      musicPlayerRef.current.play()
      gameStateRef.current.resume()
      setGameState("playing")
    }
  }

  const handleRestart = () => {
    if (!musicPlayerRef.current || !gameStateRef.current) return

    gameStateRef.current.reset()
    musicPlayerRef.current.restart()

    // Reseta score e combo, mas mantém o high score (maxCombo)
    setScore(0)
    setCombo(0)
    setAccuracy(100)

    setGameState("playing")
  }

  const resetGame = () => {
    if (musicPlayerRef.current) {
      musicPlayerRef.current.stop()
    }
    if (gameStateRef.current) {
      gameStateRef.current.reset()
    }
    setGameState("menu")
    setScore(0)
    setCombo(0)
    setMaxCombo(0)
    setAccuracy(100)
    setAudioFile(null)
    setAnalysisInfo("")
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  useEffect(() => {
    const musicPlayer = musicPlayerRef.current
    if (musicPlayer) {
      const handleSongEnd = () => {
        setGameState("finished")
      }
      musicPlayer.audio.addEventListener("ended", handleSongEnd)

      return () => {
        musicPlayer.audio.removeEventListener("ended", handleSongEnd)
      }
    }
  }, [gameState])

  useEffect(() => {
    return () => {
      if (musicPlayerRef.current) {
        musicPlayerRef.current.stop()
      }
    }
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-8">
        <div className="text-center mb-4 sm:mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold mb-2 text-white">Rhythm Game Pro</h1>
          <div className="flex items-center justify-center gap-4 text-sm text-gray-400 flex-wrap">
            <div className="flex items-center gap-1">
              <Music className="w-4 h-4" />
              Cores Únicas por Grupo
            </div>
            <div className="flex items-center gap-1">
              <Eye className="w-4 h-4" />
              Aparição Inteligente
            </div>
            <div className="flex items-center gap-1">
              <Target className="w-4 h-4" />
              Clique Individual
            </div>
            <div className="flex items-center gap-1">
              <Zap className="w-4 h-4" />
              Penalidade Suave
            </div>
            {hasMounted && isMobile && (
              <div className="flex items-center gap-1">
                <Smartphone className="w-4 h-4" />
                Mobile Otimizado
              </div>
            )}
          </div>
        </div>

        {gameState === "menu" && (
          <div className="max-w-md mx-auto">
            <Card className="p-4 sm:p-6 bg-slate-800/50 backdrop-blur-sm border-slate-600">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Escolha uma música</label>
                  <div className="grid grid-cols-1 gap-3">
                    {PRELOADED_SONGS.map((song) => (
                      <Button
                        key={song.name}
                        onClick={() => startPreloadedGame(song.name)}
                        variant="outline"
                        className="w-full border-slate-500 hover:bg-slate-700 text-sm sm:text-base py-3 sm:py-2 flex justify-between items-center"
                      >
                        <span>
                          {song.title}
                          <span className="text-xs text-gray-400 ml-2">{song.artist}</span>
                        </span>
                        <Play className="w-4 h-4" />
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-slate-600" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-slate-800/80 px-2 text-slate-400">Ou</span>
                  </div>
                </div>

                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="audio/mp3,audio/mpeg"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    variant="outline"
                    className="w-full border-slate-500 hover:bg-slate-700 text-sm sm:text-base py-3 sm:py-2"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload de Música
                  </Button>
                </div>

                {audioFile && (
                  <div className="text-center space-y-2 pt-2">
                    <p className="text-xs sm:text-sm text-gray-400 break-all">{audioFile.name}</p>
                    <Button
                      onClick={startUploadedGame}
                      size={isMobile ? "default" : "sm"}
                      className="w-full bg-green-600 hover:bg-green-700"
                    >
                      Analisar e Jogar
                    </Button>
                  </div>
                )}

                <div className="text-xs text-gray-500 space-y-1 bg-slate-700/30 rounded p-3 mt-4">
                  <p className="font-semibold text-gray-300 mb-2">🎮 Como Jogar:</p>
                  <p>
                    🎯 <strong>Sequência ideal:</strong> Clique na ordem (dourado = próximo)
                  </p>
                  <p>
                    👁️ <strong>Aparição inteligente:</strong> Bolhas aparecem no momento certo
                  </p>
                  <p>
                    ⚡ <strong>Clique individual:</strong> Apenas a bolha clicada desaparece
                  </p>
                  <p>
                    🌈 <strong>Cores únicas:</strong> Cada grupo tem sua cor
                  </p>
                  <p>
                    🎵 <strong>Densidade adaptativa:</strong> Menos poluição visual
                  </p>
                  <p>
                    <strong>Fones de ouvido</strong> recomendados para a melhor experiência!
                  </p>
                </div>
              </div>
            </Card>
          </div>
        )}

        {gameState === "loading" && (
          <div className="text-center">
            <p className="mb-2 text-lg animate-pulse">{analysisInfo || "Carregando música..."}</p>
            <Progress value={loadingProgress} className="w-1/2 mx-auto" />
          </div>
        )}

        {(gameState === "playing" ||
          gameState === "paused" ||
          gameState === "finished" ||
          gameState === "countdown") && (
          <div className="pb-24 md:pb-0">
            <div className="flex flex-col md:flex-row gap-4 sm:gap-6">
              {/* Game Canvas Column */}
              <div className="md:w-3/4 w-full relative">
                {gameState === "countdown" && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-20 rounded-2xl">
                    <div className="text-6xl font-bold text-white animate-ping-once">
                      {countdown > 0 ? countdown : "GO!"}
                    </div>
                  </div>
                )}
                <GameCanvas
                  gameState={gameStateRef.current}
                  musicPlayer={musicPlayerRef.current}
                  isPlaying={gameState === "playing"}
                  isMobile={isMobile}
                />
              </div>

              {/* Score and Desktop Controls Column */}
              <div className="md:w-1/4 w-full space-y-3">
                <Card className="p-3 sm:p-4 bg-slate-800/50 backdrop-blur-sm border-slate-600">
                  <h3 className="font-bold text-lg mb-2">Placar</h3>
                  <div className="text-2xl sm:text-3xl font-bold text-green-400 mb-2">{score.toLocaleString()}</div>
                  <div className="flex justify-between text-sm">
                    <span>Combo</span>
                    <span className="font-semibold">{combo}x</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Max Combo</span>
                    <span className="font-semibold">{maxCombo}x</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Precisão</span>
                    <span className="font-semibold">{accuracy.toFixed(2)}%</span>
                  </div>
                </Card>

                {/* Desktop Controls */}
                <Card className="p-3 sm:p-4 bg-slate-800/50 backdrop-blur-sm border-slate-600 hidden md:block">
                  <h3 className="font-bold text-lg mb-2">Controles</h3>
                  <div className="flex flex-col gap-2">
                    <Button
                      onClick={togglePause}
                      className="w-full bg-blue-600 hover:bg-blue-700"
                      disabled={gameState !== "playing" && gameState !== "paused"}
                    >
                      {gameState === "playing" ? (
                        <Pause className="w-4 h-4 mr-2" />
                      ) : (
                        <Play className="w-4 h-4 mr-2" />
                      )}
                      {gameState === "playing" ? "Pausar" : "Continuar"}
                    </Button>
                    <Button
                      onClick={handleRestart}
                      className="w-full bg-green-600 hover:bg-green-700"
                      disabled={gameState === "countdown"}
                    >
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Reiniciar
                    </Button>
                    <Button
                      onClick={resetGame}
                      variant="destructive"
                      className="w-full"
                      disabled={gameState === "countdown"}
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Nova Música
                    </Button>
                  </div>
                </Card>
              </div>
            </div>

            {/* Mobile Controls */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900/90 backdrop-blur-sm p-3 border-t border-slate-700 shadow-lg">
              <div className="flex justify-around items-center gap-2">
                <Button
                  onClick={togglePause}
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                  disabled={gameState !== "playing" && gameState !== "paused"}
                  size="lg"
                >
                  {gameState === "playing" ? (
                    <Pause className="w-5 h-5" />
                  ) : (
                    <Play className="w-5 h-5" />
                  )}
                </Button>
                <Button
                  onClick={handleRestart}
                  className="flex-1 bg-green-600 hover:bg-green-700"
                  disabled={gameState === "countdown"}
                  size="lg"
                >
                  <RotateCcw className="w-5 h-5" />
                </Button>
                <Button onClick={resetGame} variant="destructive" className="flex-1" size="lg">
                  <Upload className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
