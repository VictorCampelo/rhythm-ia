export class MusicPlayer {
  private audioElement: HTMLAudioElement;
  private onEnded: () => void;
  public isPlaying = false;

  constructor(audioUrl: string, onEnded: () => void) {
    this.audioElement = new Audio(audioUrl);
    this.audioElement.crossOrigin = 'anonymous';
    this.onEnded = onEnded;
    this.audioElement.addEventListener('ended', this._handleEnded);
  }

  private _handleEnded = () => {
    this.isPlaying = false;
    this.onEnded();
  };

  async load(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.audioElement.readyState >= 2) {
        resolve();
        return;
      }

      this.audioElement.addEventListener('loadeddata', () => {
        resolve();
      });

      this.audioElement.addEventListener('error', () => {
        reject(new Error('Failed to load audio file.'));
      });
    });
  }

  play() {
    if (this.isPlaying) return;
    const promise = this.audioElement.play();
    if (promise !== undefined) {
      promise.catch(error => {
        console.error('Audio play failed:', error);
      });
    }
    this.isPlaying = true;
  }

  pause() {
    if (!this.isPlaying) return;
    this.audioElement.pause();
    this.isPlaying = false;
  }

  stop() {
    this.pause();
    this.audioElement.currentTime = 0;
  }

  getCurrentTime(): number {
    return this.audioElement.currentTime;
  }

  getDuration(): number {
    return this.audioElement.duration || 0;
  }

  seek(time: number) {
    this.audioElement.currentTime = time;
  }

  getAudioElement(): HTMLAudioElement {
    return this.audioElement;
  }

  dispose() {
    // Remove event listeners
    this.audioElement.removeEventListener('ended', this._handleEnded);
    this.audioElement.removeEventListener('loadeddata', () => {});
    this.audioElement.removeEventListener('error', () => {});

    // Stop playback if playing
    if (this.isPlaying) {
      this.pause();
    }

    // Reset current time
    this.audioElement.currentTime = 0;

    // Clear references
    this.audioElement.src = '';
    this.audioElement.load();
  }
}
