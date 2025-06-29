export class MusicPlayer {
  public audio: HTMLAudioElement
  private startTime = 0
  private pausedAt = 0
  private isCurrentlyPlaying = false
  private audioOffset = 0 // Will be calculated dynamically

  constructor(audioSource: File | string) {
    this.audio = new Audio()
    if (typeof audioSource === "string") {
      this.audio.src = audioSource
    } else {
      this.audio.src = URL.createObjectURL(audioSource)
    }
    this.audio.preload = "auto"

    // Reduce audio latency
    this.audio.crossOrigin = "anonymous"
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

  play(): Promise<void> {
    return new Promise((resolve, reject) => {
      const onPlaying = () => {
        this.audio.removeEventListener("playing", onPlaying)
        const playStartTime = performance.now()

        if (this.pausedAt > 0) {
          // Resuming
          this.startTime = playStartTime - this.pausedAt
        } else {
          // Starting from beginning, calculate dynamic offset
          this.startTime = playStartTime
          // Latency is the difference between when we told it to play and when it actually started
          this.audioOffset = (performance.now() - playPromiseTime) || 0
          console.log(`Audio latency detected: ${this.audioOffset.toFixed(2)}ms`)
        }
        this.isCurrentlyPlaying = true
        this.pausedAt = 0
        resolve()
      }

      if (this.pausedAt > 0) {
        this.audio.currentTime = this.pausedAt / 1000
      } else {
        this.audio.currentTime = 0
      }

      this.audio.addEventListener("playing", onPlaying)

      const playPromiseTime = performance.now()
      const playPromise = this.audio.play()
      if (playPromise !== undefined) {
        playPromise.catch((error) => {
          this.audio.removeEventListener("playing", onPlaying)
          console.error("Error playing audio:", error)
          this.isCurrentlyPlaying = false
          reject(error)
        })
      }
    })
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
    const elapsedTime = (performance.now() - this.startTime - this.audioOffset) / 1000

    // No longer need a static offset
    return Math.max(0, elapsedTime)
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
    if (this.audio.src.startsWith("blob:")) {
      URL.revokeObjectURL(this.audio.src)
    }
  }
}
