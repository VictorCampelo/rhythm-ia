export class MusicPlayer {
  private audio: HTMLAudioElement
  private startTime = 0
  private pausedAt = 0
  private isCurrentlyPlaying = false
  private audioOffset = 0 // Compensation for audio latency

  constructor(audioFile: File) {
    this.audio = new Audio()
    this.audio.src = URL.createObjectURL(audioFile)
    this.audio.preload = "auto"

    // Reduce audio latency
    this.audio.crossOrigin = "anonymous"

    // Estimate audio latency (typical browser latency is 20-100ms)
    this.audioOffset = 50 // ms - can be adjusted based on testing
  }

  async load(): Promise<void> {
    return new Promise((resolve, reject) => {
      const onCanPlay = () => {
        this.audio.removeEventListener("canplaythrough", onCanPlay)
        this.audio.removeEventListener("error", onError)
        resolve()
      }

      const onError = (error: any) => {
        this.audio.removeEventListener("canplaythrough", onCanPlay)
        this.audio.removeEventListener("error", onError)
        reject(error)
      }

      this.audio.addEventListener("canplaythrough", onCanPlay)
      this.audio.addEventListener("error", onError)
      this.audio.load()
    })
  }

  play() {
    if (this.pausedAt > 0) {
      // Resume from paused position
      this.audio.currentTime = this.pausedAt / 1000
      this.startTime = performance.now() - this.pausedAt
    } else {
      // Start from beginning
      this.audio.currentTime = 0
      this.startTime = performance.now()
    }

    this.isCurrentlyPlaying = true
    this.pausedAt = 0

    // Use promise to handle play() properly
    const playPromise = this.audio.play()
    if (playPromise !== undefined) {
      playPromise.catch((error) => {
        console.error("Error playing audio:", error)
        this.isCurrentlyPlaying = false
      })
    }
  }

  pause() {
    if (this.isCurrentlyPlaying) {
      this.pausedAt = performance.now() - this.startTime
      this.audio.pause()
      this.isCurrentlyPlaying = false
    }
  }

  stop() {
    this.audio.pause()
    this.audio.currentTime = 0
    this.startTime = 0
    this.pausedAt = 0
    this.isCurrentlyPlaying = false
  }

  restart() {
    this.stop()
    this.play()
  }

  getCurrentTime(): number {
    if (!this.isCurrentlyPlaying) {
      return this.pausedAt / 1000
    }

    // Use high-resolution timing for better sync
    const elapsedTime = (performance.now() - this.startTime) / 1000

    // Apply audio offset compensation
    return Math.max(0, elapsedTime - this.audioOffset / 1000)
  }

  getDuration(): number {
    return this.audio.duration || 0
  }

  isPlaying(): boolean {
    return this.isCurrentlyPlaying && !this.audio.paused
  }

  setVolume(volume: number) {
    this.audio.volume = Math.max(0, Math.min(1, volume))
  }

  // Get the actual audio element time for debugging
  getAudioTime(): number {
    return this.audio.currentTime
  }

  // Sync check - compare our calculated time with actual audio time
  getSyncDifference(): number {
    return Math.abs(this.getCurrentTime() - this.audio.currentTime)
  }

  dispose() {
    this.stop()
    URL.revokeObjectURL(this.audio.src)
  }
}
