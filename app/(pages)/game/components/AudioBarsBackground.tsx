'use client'

import { useCallback, useEffect, useRef } from 'react';

interface AudioBarsBackgroundProps {
  isPlaying: boolean
  peaks: Array<{ time: number; strength: number }>
  currentTime: number
  performanceMode?: boolean
}

export default function AudioBarsBackground({
  isPlaying,
  peaks,
  currentTime,
  performanceMode = false,
}: AudioBarsBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const frameRef = useRef<number | null>(null)
  const barsRef = useRef<number[]>([])
  const lastUpdateRef = useRef<number>(0)

  const barCount = performanceMode ? 16 : 24
  const colors = [
    '#ec4899',
    '#f43f5e',
    '#f97316',
    '#fb923c',
    '#fbbf24',
    '#facc15',
  ]

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const now = performance.now()
    if (now - lastUpdateRef.current < (performanceMode ? 50 : 33)) return
    lastUpdateRef.current = now

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const width = canvas.clientWidth * dpr
    const height = canvas.clientHeight * dpr

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }

    ctx.resetTransform()
    ctx.scale(dpr, dpr)

    const w = canvas.clientWidth
    const h = canvas.clientHeight

    ctx.clearRect(0, 0, w, h)

    if (barsRef.current.length !== barCount) {
      barsRef.current = Array(barCount)
        .fill(0)
        .map(() => Math.random() * 0.2 + 0.1)
    }

    const nearbyPeaks = peaks.filter(
      p => Math.abs(p.time - currentTime) < 0.5
    )
    const intensity = nearbyPeaks.reduce((sum, p) => sum + p.strength, 0) / 3

    for (let i = 0; i < barCount; i++) {
      const freqBias = Math.sin((i / barCount) * Math.PI)
      const randomness = Math.random() * 0.4
      const target = isPlaying
        ? randomness + intensity * 0.8 * freqBias
        : 0.05 + Math.random() * 0.08
      barsRef.current[i] += (target - barsRef.current[i]) * 0.2
    }

    const barWidth = w / barCount
    const gap = barWidth * 0.25

    for (let i = 0; i < barCount; i++) {
      const x = i * barWidth
      const barH = Math.max(h * 0.05, barsRef.current[i] * h * 0.75)
      const colorIdx = Math.floor((i / barCount) * colors.length)
      const gradient = ctx.createLinearGradient(0, h, 0, h - barH)
      gradient.addColorStop(0, colors[colorIdx] + '90')
      gradient.addColorStop(1, colors[colorIdx] + '10')
      ctx.fillStyle = gradient
      ctx.fillRect(x + gap / 2, h - barH, barWidth - gap, barH)
    }
  }, [isPlaying, peaks, currentTime, performanceMode, barCount, colors])

  const animate = useCallback(() => {
    draw()
    if (isPlaying) frameRef.current = requestAnimationFrame(animate)
  }, [draw, isPlaying])

  useEffect(() => {
    draw()
    if (isPlaying) frameRef.current = requestAnimationFrame(animate)
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current)
    }
  }, [animate, draw, isPlaying])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none opacity-40"
      style={{ mixBlendMode: 'screen' }}
    />
  )
}
