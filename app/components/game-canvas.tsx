"use client"

import type React from "react"
import { useEffect, useRef, useCallback } from "react"
import type { GameState, ClickablePoint } from "../lib/game-state"
import type { MusicPlayer } from "../lib/music-player"


interface GameCanvasProps {
  gameState: GameState | null
  musicPlayer: MusicPlayer | null
  isPlaying: boolean
  isMobile?: boolean
  onFeedback?: (feedback: FeedbackData) => void
}

interface FeedbackData {
  accuracy: string
  points: number
  position: { x: number; y: number }
  isGroupComplete?: boolean
  wasOutOfSequence?: boolean
  noteType: string
}

export default function GameCanvas({ gameState, musicPlayer, isPlaying, isMobile = false, onFeedback }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationFrameRef = useRef<number | undefined>(undefined)

  const drawCircle = useCallback(
    (ctx: CanvasRenderingContext2D, point: ClickablePoint, currentTime: number, nextPoint: ClickablePoint | null) => {
      const {
        time,
        number,
        groupNumber,
        wasClicked,
        color,
        noteType,
        intensity,
        isGroupComplete,
        isClickable,
        isNextInSequence,
      } = point

      const canvas = ctx.canvas
      // Converte coordenadas normalizadas para pixels
      const x = point.x * canvas.width
      const y = point.y * canvas.height

      if (wasClicked) return

      const timeDiff = time - currentTime
      const responsiveScale = Math.min(Math.max(canvas.width / (isMobile ? 400 : 800), 0.7), 1.5)

      const baseAppearTime = isMobile ? 1800 : 2200
      const hitWindow = isMobile ? 400 : 350

      // Sistema inteligente de aparição visual
      let appearTime = baseAppearTime

      // Ajusta aparição baseado na proximidade do hit
      if (Math.abs(timeDiff) < 1000) {
        // Muito próximo do hit - aparece mais cedo para dar tempo de reagir
        appearTime = baseAppearTime * 1.2
      } else if (timeDiff > 3000) {
        // Muito longe - aparece mais tarde para não poluir
        appearTime = baseAppearTime * 0.8
      }

      if (timeDiff > appearTime || timeDiff < -hitWindow) return

      let opacity = 1
      let scale = 1
      let approachScale = 1
      let pulse = 0

      // Animação de aparição mais suave e inteligente
      if (timeDiff > 0) {
        const progress = 1 - timeDiff / appearTime

        // Aparição gradual mais suave
        if (timeDiff > appearTime * 0.7) {
          // Fase inicial - muito sutil
          opacity = Math.max(0.2, progress * 0.5)
          scale = 0.3 + progress * 0.4
        } else if (timeDiff > appearTime * 0.4) {
          // Fase intermediária - mais visível
          opacity = Math.max(0.5, progress * 0.8)
          scale = 0.6 + progress * 0.3
        } else {
          // Fase final - totalmente visível
          opacity = Math.max(0.8, progress)
          scale = 0.8 + progress * 0.2
        }

        approachScale = 2.5 - progress * 1.5
      } else {
        const fadeProgress = Math.abs(timeDiff) / hitWindow
        opacity = Math.max(0, 1 - fadeProgress * 0.5)
        scale = 1 + fadeProgress * 0.1
      }

      // Pulsação especial para próximo na sequência
      if (isNextInSequence) {
        pulse = (Math.sin(currentTime * 0.015) + 1) * 0.5
        scale *= 1 + pulse * 0.15
      }

      // Raio base menor para mobile para as bolhas não ficarem tão grandes.
      const baseRadius = Math.max(28, Math.min(55, (isMobile ? 30 : 45) * responsiveScale))
      const hitRadius = baseRadius * scale
      const approachRadius = hitRadius * approachScale

      ctx.save()

      // Destaque especial para próximo na sequência
      if (isNextInSequence && opacity > 0.6) {
        // Só mostra destaque quando a bolha está bem visível
        ctx.globalAlpha = (0.6 + pulse * 0.4) * opacity
        ctx.beginPath()
        ctx.arc(x, y, hitRadius * (2.0 + pulse * 0.4), 0, Math.PI * 2)
        ctx.strokeStyle = "#ffd700"
        ctx.lineWidth = 5
        ctx.stroke()

        ctx.globalAlpha = (0.1 + pulse * 0.05) * opacity
        ctx.beginPath()
        ctx.arc(x, y, isMobile ? 100 : 120, 0, Math.PI * 2)
        ctx.fillStyle = "#ffd700"
        ctx.fill()
      } else if (isClickable && opacity > 0.4) {
        // Indicação sutil para outros pontos clicáveis
        ctx.globalAlpha = 0.3 * opacity
        ctx.beginPath()
        ctx.arc(x, y, hitRadius * 1.6, 0, Math.PI * 2)
        ctx.strokeStyle = color
        ctx.lineWidth = 2
        ctx.stroke()
      }

      // Approach circle - só aparece quando necessário
      if (timeDiff > 0 && timeDiff < appearTime * 0.6 && approachScale > 1.1) {
        ctx.globalAlpha = opacity * 0.6
        ctx.beginPath()
        ctx.arc(x, y, approachRadius, 0, Math.PI * 2)
        ctx.strokeStyle = isNextInSequence ? "#ffd700" : color
        ctx.lineWidth = isMobile ? 2 : 3
        ctx.stroke()
      }

      // Círculo principal com gradiente 3D mais bonito
      const mainGradient = ctx.createRadialGradient(x - hitRadius * 0.4, y - hitRadius * 0.4, 0, x, y, hitRadius * 1.2)
      mainGradient.addColorStop(0, adjustColorBrightness(color, 150))
      mainGradient.addColorStop(0.3, adjustColorBrightness(color, 80))
      mainGradient.addColorStop(0.7, color)
      mainGradient.addColorStop(1, adjustColorBrightness(color, -80))

      ctx.globalAlpha = opacity
      ctx.beginPath()
      ctx.arc(x, y, hitRadius, 0, Math.PI * 2)
      ctx.fillStyle = mainGradient
      ctx.fill()

      // Reflexo brilhante no topo
      const highlightGradient = ctx.createRadialGradient(
        x - hitRadius * 0.3, y - hitRadius * 0.3, 0,
        x - hitRadius * 0.3, y - hitRadius * 0.3, hitRadius * 0.6
      )
      highlightGradient.addColorStop(0, "rgba(255, 255, 255, 0.8)")
      highlightGradient.addColorStop(0.5, "rgba(255, 255, 255, 0.3)")
      highlightGradient.addColorStop(1, "rgba(255, 255, 255, 0)")

      ctx.globalAlpha = opacity * 0.7
      ctx.beginPath()
      ctx.arc(x - hitRadius * 0.2, y - hitRadius * 0.2, hitRadius * 0.4, 0, Math.PI * 2)
      ctx.fillStyle = highlightGradient
      ctx.fill()

      // Borda com efeito de brilho
      ctx.globalAlpha = opacity
      ctx.beginPath()
      ctx.arc(x, y, hitRadius, 0, Math.PI * 2)

      if (isNextInSequence && opacity > 0.6) {
        ctx.strokeStyle = "#ffd700"
        ctx.lineWidth = 5
        ctx.shadowColor = "#ffd700"
        ctx.shadowBlur = 15
        ctx.stroke()

        // Borda externa dourada pulsante
        ctx.globalAlpha = opacity * (0.6 + pulse * 0.4)
        ctx.beginPath()
        ctx.arc(x, y, hitRadius * 1.1, 0, Math.PI * 2)
        ctx.strokeStyle = "#ffd700"
        ctx.lineWidth = 2
        ctx.stroke()
      } else {
        ctx.strokeStyle = adjustColorBrightness(color, 120)
        ctx.lineWidth = 3
        ctx.shadowColor = color
        ctx.shadowBlur = 8
        ctx.stroke()
      }
      ctx.shadowBlur = 0

      // Círculo interno com gradiente
      const innerRadius = hitRadius * 0.6
      const innerGradient = ctx.createRadialGradient(x, y, 0, x, y, innerRadius)
      innerGradient.addColorStop(0, adjustColorBrightness(color, 200))
      innerGradient.addColorStop(0.5, adjustColorBrightness(color, 100))
      innerGradient.addColorStop(1, adjustColorBrightness(color, 30))

      ctx.globalAlpha = opacity * 0.9
      ctx.beginPath()
      ctx.arc(x, y, innerRadius, 0, Math.PI * 2)
      ctx.fillStyle = innerGradient
      ctx.fill()

      // Pequenos detalhes brilhantes
      for (let i = 0; i < 3; i++) {
        const angle = (currentTime * 0.01 + i * Math.PI * 0.66) % (Math.PI * 2)
        const sparkleX = x + Math.cos(angle) * hitRadius * 0.7
        const sparkleY = y + Math.sin(angle) * hitRadius * 0.7

        ctx.globalAlpha = opacity * (0.3 + Math.sin(currentTime * 0.02 + i) * 0.2)
        ctx.fillStyle = "#ffffff"
        ctx.beginPath()
        ctx.arc(sparkleX, sparkleY, 2, 0, Math.PI * 2)
        ctx.fill()
      }

      // Números - só aparecem quando a bolha está suficientemente visível
      if (opacity > 0.4) {
        const fontSize = Math.floor((isMobile ? 18 : 24) * scale * responsiveScale)
        ctx.font = `bold ${fontSize}px Arial`
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"

        // Sombra do número
        ctx.globalAlpha = opacity * 0.8
        ctx.fillStyle = "rgba(0, 0, 0, 0.8)"
        ctx.fillText(number.toString(), x + 2, y + 2)

        // Número principal
        ctx.globalAlpha = opacity
        if (isNextInSequence && opacity > 0.6) {
          ctx.fillStyle = "#000000"
          ctx.strokeStyle = "#ffd700"
          ctx.lineWidth = Math.max(1, 2 * responsiveScale)
          ctx.strokeText(number.toString(), x, y)
        } else {
          ctx.fillStyle = "#ffffff"
        }
        ctx.fillText(number.toString(), x, y)

        // Número do grupo - só quando bem visível
        if (opacity > 0.6) {
          const groupFontSize = Math.floor((isMobile ? 10 : 12) * scale * responsiveScale)
          ctx.font = `bold ${groupFontSize}px Arial`
          ctx.fillStyle = adjustColorBrightness(color, 150)
          ctx.globalAlpha = opacity * 0.8
          ctx.fillText(`G${groupNumber}`, x, y + Math.floor((isMobile ? 20 : 24) * responsiveScale))
        }

        // Indicador de tipo - só quando bem visível
        if (opacity > 0.5) {
          const typeSymbols = {
            bass: "●",
            mid: "▲",
            treble: "♦",
            full: "★",
          }

          const symbolSize = Math.floor((isMobile ? 14 : 16) * scale * responsiveScale)
          ctx.font = `${symbolSize}px Arial`
          ctx.fillStyle = color
          ctx.globalAlpha = opacity * 0.7
          ctx.fillText(typeSymbols[noteType], x + hitRadius + Math.floor(12 * responsiveScale), y)
        }
      }

      ctx.restore()
    },
    [isMobile],
  )

  const adjustColorBrightness = useCallback((hexColor: string, amount: number) => {
    const hex = hexColor.replace("#", "")
    const clamp = (val: number) => Math.max(0, Math.min(255, val))

    const r = clamp(Number.parseInt(hex.slice(0, 2), 16) + amount)
    const g = clamp(Number.parseInt(hex.slice(2, 4), 16) + amount)
    const b = clamp(Number.parseInt(hex.slice(4, 6), 16) + amount)

    const toHex = (val: number) => Math.round(val).toString(16).padStart(2, "0")
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`
  }, [])

  const drawGroupConnections = useCallback(
    (ctx: CanvasRenderingContext2D, points: ClickablePoint[], currentTime: number) => {
      if (points.length < 2) return

      const canvas = ctx.canvas
      const groups: { [key: string]: ClickablePoint[] } = {}
      points.forEach((point) => {
        if (!groups[point.groupId]) {
          groups[point.groupId] = []
        }
        groups[point.groupId].push(point)
      })

      ctx.save()

      Object.values(groups).forEach((group) => {
        if (group.length < 2) return

        const sortedGroup = [...group].sort((a, b) => a.number - b.number)
        const groupColor = sortedGroup[0].color

        // Só desenha conexões para bolhas que estão suficientemente visíveis
        const visiblePoints = sortedGroup.filter((point) => {
          const timeDiff = point.time - currentTime
          const baseAppearTime = isMobile ? 1800 : 2200
          return timeDiff <= baseAppearTime * 0.7 && timeDiff >= -500 && !point.wasClicked
        })

        if (visiblePoints.length < 2) return

        ctx.strokeStyle = `${groupColor}40` // Mais sutil
        ctx.lineWidth = isMobile ? 2 : 3
        ctx.lineCap = "round"
        ctx.globalAlpha = 0.6

        ctx.beginPath()
        for (let i = 0; i < visiblePoints.length - 1; i++) {
          const current = visiblePoints[i]
          const next = visiblePoints[i + 1]

          // Converte posições normalizadas para pixels
          const currentPx = { x: current.x * canvas.width, y: current.y * canvas.height }
          const nextPx = { x: next.x * canvas.width, y: next.y * canvas.height }

          if (i === 0) {
            ctx.moveTo(currentPx.x, currentPx.y)
          }
          ctx.lineTo(nextPx.x, nextPx.y)
        }
        ctx.stroke()
      })

      ctx.restore()
    },
    [isMobile],
  )

  const createParticleEffect = useCallback((x: number, y: number, color: string, count: number) => {
    const canvas = canvasRef.current
    if (!canvas) return

    for (let i = 0; i < count; i++) {
      const particle = document.createElement("div")
      particle.style.position = "absolute"
      particle.style.left = `${x}px`
      particle.style.top = `${y}px`
      particle.style.width = "12px"
      particle.style.height = "12px"
      particle.style.backgroundColor = color
      particle.style.borderRadius = "50%"
      particle.style.pointerEvents = "none"
      particle.style.zIndex = "999"
      particle.style.boxShadow = `0 0 8px ${color}`

      canvas.parentElement?.appendChild(particle)

      const angle = (i / count) * Math.PI * 2
      const distance = isMobile ? 80 + Math.random() * 60 : 100 + Math.random() * 80
      const targetX = Math.cos(angle) * distance
      const targetY = Math.sin(angle) * distance

      particle.animate([
        { transform: 'translate(-50%, -50%) scale(1)', opacity: '1' },
        { transform: `translate(${targetX - 6}px, ${targetY - 6}px) scale(0)`, opacity: '0' }
      ], {
        duration: 1000,
        easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
        fill: 'forwards'
      }).onfinish = () => particle.remove()
    }
  }, [isMobile])

  const showHitEffect = useCallback(
    (result: {
      accuracy: string
      points: number
      noteType: string
      position: { x: number; y: number }
      isGroupComplete?: boolean
      wasOutOfSequence?: boolean
      skippedNotes?: number
    }) => {
      const canvas = canvasRef.current
      if (!canvas) return

      const { accuracy, points, position, isGroupComplete, wasOutOfSequence } = result
      const { x, y } = position

      if (onFeedback) {
        onFeedback({
          accuracy,
          points,
          position,
          isGroupComplete,
          wasOutOfSequence,
          noteType: result.noteType
        })
      }

      const colors = {
        perfect: "#00ff88",
        good: "#4da6ff",
        ok: "#ffaa00",
        early: "#ff8c00",
        miss: "#ff4757",
      }

      // Efeito visual no canvas (círculos concêntricos)
      const rippleCount = accuracy === "perfect" ? 3 : accuracy === "good" ? 2 : 1
      for (let i = 0; i < rippleCount; i++) {
        setTimeout(() => {
          const ripple = document.createElement("div")
          ripple.style.position = "absolute"
          ripple.style.left = `${x}px`
          ripple.style.top = `${y}px`
          ripple.style.width = "20px"
          ripple.style.height = "20px"
          ripple.style.border = `3px solid ${colors[accuracy as keyof typeof colors]}`
          ripple.style.borderRadius = "50%"
          ripple.style.transform = "translate(-50%, -50%)"
          ripple.style.pointerEvents = "none"
          ripple.style.zIndex = "998"

          canvas.parentElement?.appendChild(ripple)

          ripple.animate([
            { transform: 'translate(-50%, -50%) scale(0)', opacity: '0.8' },
            { transform: 'translate(-50%, -50%) scale(4)', opacity: '0' }
          ], {
            duration: 600,
            easing: 'ease-out',
            fill: 'forwards'
          }).onfinish = () => ripple.remove()
        }, i * 100)
      }

      // Partículas para hits bons
      if ((accuracy === "perfect" || accuracy === "good") && !wasOutOfSequence) {
        const particleCount = accuracy === "perfect" ? (isMobile ? 16 : 20) : isMobile ? 12 : 16
        const particleColor = colors[accuracy as keyof typeof colors]
        createParticleEffect(x, y, particleColor, particleCount)
      }

      // Flash de tela para hits perfeitos
      if (accuracy === "perfect" && !wasOutOfSequence) {
        const flash = document.createElement("div")
        flash.style.position = "absolute"
        flash.style.inset = "0"
        flash.style.backgroundColor = colors.perfect
        flash.style.opacity = "0.1"
        flash.style.pointerEvents = "none"
        flash.style.zIndex = "997"

        canvas.parentElement?.appendChild(flash)

        flash.animate([
          { opacity: '0.2' },
          { opacity: '0' }
        ], {
          duration: 200,
          easing: 'ease-out',
          fill: 'forwards'
        }).onfinish = () => flash.remove()
      }
    },
    [isMobile, onFeedback, createParticleEffect],
  )

  const handleCanvasClick = useCallback(
    (clientX: number, clientY: number) => {
      if (!gameState || !musicPlayer || !isPlaying) return

      const canvas = canvasRef.current
      if (!canvas) return

      const rect = canvas.getBoundingClientRect()
      const x = clientX - rect.left
      const y = clientY - rect.top

      const currentTime = musicPlayer.getCurrentTime() * 1000
      const result = gameState.handleClick(x, y, currentTime, canvas.width, canvas.height)

      if (result) {
        showHitEffect(result)
      }
    },
    [gameState, musicPlayer, isPlaying, showHitEffect],
  )

  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLCanvasElement>) => {
      handleCanvasClick(event.clientX, event.clientY)
    },
    [handleCanvasClick],
  )

  const handleTouch = useCallback(
    (event: React.TouchEvent<HTMLCanvasElement>) => {
      event.preventDefault()
      if (event.touches.length > 0) {
        const touch = event.touches[0]
        handleCanvasClick(touch.clientX, touch.clientY)
      }
    },
    [handleCanvasClick],
  )

  const gameLoop = useCallback(() => {
    if (!gameState || !musicPlayer || !isPlaying) return

    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return

    const currentTime = musicPlayer.getCurrentTime() * 1000

    // Fundo animado mais bonito
    const gradient = ctx.createRadialGradient(
      canvas.width / 2, canvas.height / 2, 0,
      canvas.width / 2, canvas.height / 2, Math.max(canvas.width, canvas.height) / 2
    )

    const pulseIntensity = Math.sin(currentTime * 0.003) * 0.1 + 0.9
    gradient.addColorStop(0, `rgba(26, 26, 46, ${pulseIntensity})`)
    gradient.addColorStop(0.4, `rgba(22, 33, 62, ${pulseIntensity * 0.9})`)
    gradient.addColorStop(0.7, `rgba(15, 52, 96, ${pulseIntensity * 0.8})`)
    gradient.addColorStop(1, `rgba(10, 25, 47, ${pulseIntensity * 0.7})`)

    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Partículas de fundo sutis
    for (let i = 0; i < 20; i++) {
      const x = (currentTime * 0.05 + i * 40) % (canvas.width + 100) - 50
      const y = (Math.sin(currentTime * 0.001 + i) * 20) + (i * canvas.height / 20)
      const opacity = (Math.sin(currentTime * 0.002 + i * 0.5) + 1) * 0.05

      ctx.globalAlpha = opacity
      ctx.fillStyle = "#ffffff"
      ctx.beginPath()
      ctx.arc(x, y % canvas.height, 2, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.globalAlpha = 1

    gameState.update(currentTime)

    const activePoints = gameState.getActivePoints(currentTime)
    const nextPoint = gameState.getNextPoint()

    // Desenha conexões
    drawGroupConnections(ctx, activePoints, currentTime)

    // Desenha pontos
    activePoints.forEach((point) => {
      drawCircle(ctx, point, currentTime, nextPoint)
    })

    if (isPlaying) {
      animationFrameRef.current = requestAnimationFrame(gameLoop)
    }
  }, [gameState, musicPlayer, isPlaying, drawGroupConnections, drawCircle])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const resizeCanvas = () => {
      const container = canvas.parentElement
      if (container) {
        canvas.width = container.clientWidth
        canvas.height = container.clientHeight
      }
    }

    resizeCanvas()
    window.addEventListener("resize", resizeCanvas)

    return () => {
      window.removeEventListener("resize", resizeCanvas)
    }
  }, [])

  useEffect(() => {
    if (isPlaying) {
      gameLoop()
    } else {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [isPlaying, gameLoop])

  return (
    <div
      className={`relative w-full ${isMobile ? "h-[50vh] min-h-[320px] max-h-[420px]" : "h-[60vh] min-h-[400px]"} bg-gradient-to-br from-purple-900/20 via-blue-900/30 to-indigo-900/40 rounded-2xl overflow-hidden border-2 border-gradient-to-r from-purple-500/30 to-blue-500/30 shadow-2xl backdrop-blur-sm`}
      style={{
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-transparent to-blue-500/5 pointer-events-none"></div>
      <canvas
        ref={canvasRef}
        onClick={handleClick}
        onTouchStart={handleTouch}
        className="w-full h-full cursor-pointer touch-none relative z-10"
        style={{ display: "block" }}
      />
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-4 left-4 w-2 h-2 bg-green-400 rounded-full animate-pulse opacity-60"></div>
        <div className="absolute top-4 right-4 w-2 h-2 bg-blue-400 rounded-full animate-pulse opacity-60" style={{ animationDelay: '0.5s' }}></div>
        <div className="absolute bottom-4 left-4 w-2 h-2 bg-purple-400 rounded-full animate-pulse opacity-60" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-4 right-4 w-2 h-2 bg-pink-400 rounded-full animate-pulse opacity-60" style={{ animationDelay: '1.5s' }}></div>
      </div>
    </div>
  )
}
