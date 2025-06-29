"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Upload, Play, Pause, RotateCcw, Smartphone, Music, Target, Zap, Eye } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import GameCanvas from "./components/game-canvas"
import FeedbackOverlay from "./components/feedback-overlay"
import { AudioProcessor } from "./lib/audio-processor"
import { GameState } from "./lib/game-state"
import { MusicPlayer } from "./lib/music-player"

interface FeedbackData {
  accuracy: string
  points: number
  position: { x: number; y: number }
  isGroupComplete?: boolean
  wasOutOfSequence?: boolean
  noteType: string
}

export default function RhythmGame() {
  const [gameState, setGameState] = useState<"menu" | "loading" | "playing" | "paused" | "finished">("menu")
  const [audioFile, setAudioFile] = useState<File | null>(null)
  const [loadingProgress, setLoadingProgress] = useState(0)
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [maxCombo, setMaxCombo] = useState(0)
  const [accuracy, setAccuracy] = useState(100)
  const [isMobile, setIsMobile] = useState(false)
  const [analysisInfo, setAnalysisInfo] = useState<string>("")
  const [currentFeedback, setCurrentFeedback] = useState<FeedbackData | null>(null)

  const audioProcessorRef = useRef<AudioProcessor | null>(null)
  const gameStateRef = useRef<GameState | null>(null)
  const musicPlayerRef = useRef<MusicPlayer | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768 || "ontouchstart" in window)
    }

    checkMobile()
    window.addEventListener("resize", checkMobile)

    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  const handleFeedback = (feedback: FeedbackData) => {
    setCurrentFeedback(feedback)
  }

  const clearFeedback = () => {
    setCurrentFeedback(null)
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file && file.type.startsWith("audio/")) {
      setAudioFile(file)
    }
  }

  const startGame = async () => {
    if (!audioFile) return

    setGameState("loading")
    setLoadingProgress(0)

    try {
      audioProcessorRef.current = new AudioProcessor()
      const onsetData = await audioProcessorRef.current.processAudio(audioFile, (progress) => {
        setLoadingProgress(progress)
      })

      const bassNotes = onsetData.filter((o) => o.type === "bass").length
      const midNotes = onsetData.filter((o) => o.type === "mid").length
      const trebleNotes = onsetData.filter((o) => o.type === "treble").length
      const fullNotes = onsetData.filter((o) => o.type === "full").length
      const totalNotes = onsetData.length

      setAnalysisInfo(
        `${totalNotes} notas • ${bassNotes} graves • ${midNotes} médios • ${trebleNotes} agudos • ${fullNotes} full`,
      )

      gameStateRef.current = new GameState(onsetData, isMobile)
      gameStateRef.current.onScoreUpdate = (newScore, newCombo, newAccuracy) => {
        setScore(newScore)
        setCombo(newCombo)
        setMaxCombo(Math.max(maxCombo, newCombo))
        setAccuracy(newAccuracy)
      }

      musicPlayerRef.current = new MusicPlayer(audioFile)
      await musicPlayerRef.current.load()

      setGameState("playing")
      musicPlayerRef.current.play()
    } catch (error) {
      console.error("Error starting game:", error)
      setGameState("menu")
    }
  }

  const togglePause = () => {
    if (!musicPlayerRef.current || !gameStateRef.current || gameState === 'finished') return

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
    setCurrentFeedback(null) // Limpa qualquer feedback na tela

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
    const musicPlayer = musicPlayerRef.current;
    if (musicPlayer) {
      const handleSongEnd = () => {
        setGameState("finished");
      };
      musicPlayer.audio.addEventListener('ended', handleSongEnd);

      return () => {
        musicPlayer.audio.removeEventListener('ended', handleSongEnd);
      };
    }
  }, [gameState]);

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
            {isMobile && (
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
                  <label className="block text-sm font-medium mb-2">Escolha uma música (MP3)</label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="audio/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    variant="outline"
                    className="w-full border-slate-500 hover:bg-slate-700 text-sm sm:text-base py-3 sm:py-2"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Música
                  </Button>
                </div>

                {audioFile && (
                  <div className="text-center">
                    <p className="text-xs sm:text-sm text-gray-400 mb-4 break-all">{audioFile.name}</p>
                    <Button
                      onClick={startGame}
                      disabled={!audioFile}
                      size={isMobile ? "default" : "sm"}
                      className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-50"
                    >
                      Analisar e Jogar
                    </Button>
                  </div>
                )}

                <div className="text-xs text-gray-500 space-y-1 bg-slate-700/30 rounded p-3">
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
                </div>
              </div>
            </Card>
          </div>
        )}

        {(gameState === 'loading' || gameState === 'playing' || gameState === 'paused' || gameState === 'finished') && (
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 sm:gap-6">
              {/* Game Canvas Column */}
              <div className="md:col-span-3">
                {gameState === 'loading' ? (
                  <div className="w-full h-[50vh] min-h-[320px] bg-slate-800/50 backdrop-blur-sm border-slate-600 rounded-2xl flex items-center justify-center">
                    <div className="text-center space-y-4">
                      <h2 className="text-lg sm:text-xl font-semibold">Analisando Música...</h2>
                      <Progress value={loadingProgress} className="w-full" />
                    </div>
                  </div>
                ) : (
                  <GameCanvas
                    gameState={gameStateRef.current}
                    musicPlayer={musicPlayerRef.current}
                    isPlaying={gameState === "playing"}
                    isMobile={isMobile}
                    onFeedback={handleFeedback}
                  />
                )}
              </div>

              {/* Score and Controls Column */}
              <div className="space-y-3">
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

                <Card className="p-3 sm:p-4 bg-slate-800/50 backdrop-blur-sm border-slate-600">
                  <h3 className="font-bold text-lg mb-2">Controles</h3>
                  <div className="flex flex-col gap-2">
                    <Button onClick={togglePause} className="w-full bg-blue-600 hover:bg-blue-700" disabled={gameState === 'finished' || gameState === 'loading'}>
                      {gameState === 'playing' ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
                      {gameState === 'playing' ? 'Pausar' : 'Continuar'}
                    </Button>
                    <Button onClick={handleRestart} className="w-full bg-green-600 hover:bg-green-700" disabled={gameState === 'loading'}>
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Reiniciar
                    </Button>
                    <Button onClick={resetGame} variant="destructive" className="w-full" disabled={gameState === 'loading'}>
                      <Upload className="w-4 h-4 mr-2" />
                      Nova Música
                    </Button>
                  </div>
                </Card>
              </div>
            </div>
            {analysisInfo && (
              <p className="text-center text-xs text-gray-500 mt-3">{analysisInfo}</p>
            )}
          </div>
        )}

        <FeedbackOverlay feedback={currentFeedback} onComplete={clearFeedback} isMobile={isMobile} />
      </div>
    </div>
  )
}
