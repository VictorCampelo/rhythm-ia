export class MusicPlayer {
  private audioContext: AudioContext;
  private audioBuffer: AudioBuffer | null = null;
  private source: AudioBufferSourceNode | null = null;
  private gainNode: GainNode;
  public onEndedCallback: (() => void) | null = null;
  private startTime: number = 0;
  private pausedTime: number = 0;
  private isPlaying: boolean = false;
  private isLoaded: boolean = false;
  private isLoading: boolean = false;
  private isStopping: boolean = false;

  constructor(private url: string, onEnded?: () => void) {
    this.audioContext = new (window.AudioContext ||
      (window as any).webkitAudioContext)();
    this.gainNode = this.audioContext.createGain();
    this.gainNode.connect(this.audioContext.destination);
    if (onEnded) {
      this.onEndedCallback = onEnded;
    }
  }

  async load() {
    if (this.isLoaded || this.isLoading) return;
    this.isLoading = true;
    try {
      const response = await fetch(this.url);
      const arrayBuffer = await response.arrayBuffer();
      this.audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);
      this.isLoaded = true;
    } catch (error) {
      console.error("Error loading audio:", error);
    } finally {
      this.isLoading = false;
    }
  }

  async play() {
    if (this.isPlaying || !this.isLoaded) return;
    if (this.audioContext.state === "suspended") {
      await this.audioContext.resume();
    }
    this.isStopping = false;

    this.source = this.audioContext.createBufferSource();
    this.source.buffer = this.audioBuffer;
    this.source.connect(this.gainNode);
    this.source.onended = () => {
      this.isPlaying = false;
      if (!this.isStopping) {
        this.onEndedCallback?.();
      }
    };

    const offset = this.pausedTime;
    this.source.start(0, offset);
    this.startTime = this.audioContext.currentTime - offset;
    this.pausedTime = 0;
    this.isPlaying = true;
  }

  pause() {
    if (!this.isPlaying || !this.source) return;
    this.isStopping = true;
    this.source.stop();
    this.pausedTime = this.audioContext.currentTime - this.startTime;
    this.isPlaying = false;
  }

  resume() {
    this.play();
  }

  stop() {
    if (!this.source) return;
    this.isStopping = true;
    this.source.stop();
    this.isPlaying = false;
    this.pausedTime = 0;
    this.startTime = 0;
  }

  restart() {
    this.stop();
    this.play();
  }

  getCurrentTime(): number {
    if (this.pausedTime) {
      return this.pausedTime;
    }
    if (this.isPlaying) {
      return this.audioContext.currentTime - this.startTime;
    }
    return 0;
  }

  getDuration(): number {
    return this.audioBuffer?.duration || 0;
  }

  dispose() {
    this.stop();
    this.audioContext.close();
  }
}
