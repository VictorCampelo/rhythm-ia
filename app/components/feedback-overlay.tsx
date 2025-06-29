"use client"

import { useEffect, useState } from "react"

interface FeedbackData {
  accuracy: string
  points: number
  position: { x: number; y: number }
  isGroupComplete?: boolean
  wasOutOfSequence?: boolean
  noteType: string
}

interface FeedbackOverlayProps {
  feedback: FeedbackData | null
  onComplete: () => void
}

export default function FeedbackOverlay({ feedback, onComplete }: FeedbackOverlayProps) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (feedback) {
      setIsVisible(true)
      const timer = setTimeout(() => {
        setIsVisible(false)
        setTimeout(onComplete, 300)
      }, 800)
      return () => clearTimeout(timer)
    }
  }, [feedback, onComplete])

  if (!feedback) return null

  const colors = {
    perfect: "#00ff88",
    good: "#4da6ff",
    ok: "#ffaa00",
    early: "#ff8c00",
    miss: "#ff4757",
  }

  const texts = {
    perfect: "PERFECT!",
    good: "GOOD!",
    ok: "OK!",
    early: feedback.wasOutOfSequence ? "OUT OF ORDER!" : "EARLY!",
    miss: "MISS!",
  }

  const bgColors = {
    perfect: "from-green-500/20 to-emerald-500/10",
    good: "from-blue-500/20 to-cyan-500/10",
    ok: "from-yellow-500/20 to-orange-500/10",
    early: "from-orange-500/20 to-red-500/10",
    miss: "from-red-500/20 to-pink-500/10",
  }

    return (
    <div className="fixed top-4 right-4 pointer-events-none z-30">
      <div
        className={`transform transition-all duration-300 ${
          isVisible ? "translate-x-0 opacity-100" : "translate-x-full opacity-0"
        }`}
      >
        <div className={`relative p-3 rounded-lg backdrop-blur-md bg-gradient-to-br ${bgColors[feedback.accuracy as keyof typeof bgColors]} border border-white/30 shadow-lg min-w-[140px]`}>
          <div className="relative text-center space-y-1">
            <div
              className="text-lg font-bold"
              style={{
                color: colors[feedback.accuracy as keyof typeof colors]
              }}
            >
              {texts[feedback.accuracy as keyof typeof texts]}
            </div>

            <div className="text-xl font-bold text-yellow-300">
              +{feedback.points}
            </div>

            <div className="text-xs text-white/70">
              {feedback.noteType}
            </div>

            {feedback.isGroupComplete && (
              <div className="text-xs text-pink-300 animate-pulse">
                🎉 GROUP!
              </div>
            )}

            {feedback.wasOutOfSequence && (
              <div className="text-xs text-orange-300">
                ⚠️ SEQUENCE
              </div>
            )}
          </div>

          {feedback.accuracy === "perfect" && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-lg">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="absolute w-1 h-1 bg-yellow-300 rounded-full animate-ping"
                  style={{
                    top: `${Math.random() * 80 + 10}%`,
                    left: `${Math.random() * 80 + 10}%`,
                    animationDelay: `${Math.random() * 1}s`,
                    animationDuration: `${0.8 + Math.random() * 0.4}s`
                  }}
                ></div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
