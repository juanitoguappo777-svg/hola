/**
 * Horror Audio Engine using Web Audio API + Lil Uzi Vert track
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicAudio: HTMLAudioElement | null = null;
  public musicPlaying = false;
  public soundFxEnabled = true;

  constructor() {
    // Music player for user's uploaded song
    if (typeof window !== 'undefined') {
      this.musicAudio = new Audio('/assets/aistudio/Lil_Uzi_Vert_-_Poured_-__Official_Visualizer__21c09510.mp3');
      this.musicAudio.loop = true;
      this.musicAudio.volume = 0.35;
    }
  }

  private initCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public playMusic() {
    if (this.musicAudio) {
      this.musicAudio.play().then(() => {
        this.musicPlaying = true;
      }).catch(() => {
        this.musicPlaying = false;
      });
    }
  }

  public pauseMusic() {
    if (this.musicAudio) {
      this.musicAudio.pause();
      this.musicPlaying = false;
    }
  }

  public toggleMusic() {
    if (this.musicPlaying) {
      this.pauseMusic();
      return false;
    } else {
      this.playMusic();
      return true;
    }
  }

  public setMusicVolume(val: number) {
    if (this.musicAudio) {
      this.musicAudio.volume = Math.max(0, Math.min(1, val));
    }
  }

  // Synthesized horror sound effects
  public playHeartbeat(bpm = 70) {
    if (!this.soundFxEnabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(58, now);
    osc.frequency.exponentialRampToValueAtTime(25, now + 0.12);

    gain.gain.setValueAtTime(0.7, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.15);

    // Second beat of the lub-dub
    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    const secondBeatTime = now + 0.18;

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(50, secondBeatTime);
    osc2.frequency.exponentialRampToValueAtTime(20, secondBeatTime + 0.14);

    gain2.gain.setValueAtTime(0.5, secondBeatTime);
    gain2.gain.exponentialRampToValueAtTime(0.001, secondBeatTime + 0.16);

    osc2.connect(gain2);
    gain2.connect(this.ctx.destination);

    osc2.start(secondBeatTime);
    osc2.stop(secondBeatTime + 0.16);
  }

  public playFootstep() {
    if (!this.soundFxEnabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    // Low thud
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(90, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.08);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playFlashlightClick() {
    if (!this.soundFxEnabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1400, now);
    osc.frequency.exponentialRampToValueAtTime(300, now + 0.04);

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  public playItemPickup() {
    if (!this.soundFxEnabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.linearRampToValueAtTime(880, now + 0.12);

    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playDoorUnlocked() {
    if (!this.soundFxEnabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.linearRampToValueAtTime(80, now + 0.35);

    gain.gain.setValueAtTime(0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  public playMonsterProximityRoar(type: 'bonnie' | 'screamer' | 'ibai') {
    if (!this.soundFxEnabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    if (type === 'bonnie') {
      // Mechanical glitch / servo robotic growl
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(120, now);
      osc.frequency.linearRampToValueAtTime(260, now + 0.2);
      osc.frequency.linearRampToValueAtTime(70, now + 0.5);
      gain.gain.setValueAtTime(0.4, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
    } else if (type === 'screamer') {
      // Ghostly high pitch wail
      osc.type = 'square';
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.linearRampToValueAtTime(950, now + 0.2);
      osc.frequency.linearRampToValueAtTime(300, now + 0.6);
      gain.gain.setValueAtTime(0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);
    } else {
      // Deep thunderous rumble (Ibai Titan)
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(75, now);
      osc.frequency.linearRampToValueAtTime(45, now + 0.6);
      gain.gain.setValueAtTime(0.6, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.7);
    }

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.7);
  }

  /**
   * Ultra-Visceral Jumpscare Audio
   * Multi-layered violent screech, white noise blast, and pitch plunge
   */
  public playJumpscareScream(type: 'bonnie' | 'screamer' | 'ibai') {
    if (!this.soundFxEnabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    // 1. Harsh saw scream
    const osc1 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    osc1.type = 'sawtooth';
    const baseFreq = type === 'ibai' ? 140 : type === 'screamer' ? 700 : 350;
    osc1.frequency.setValueAtTime(baseFreq, now);
    osc1.frequency.exponentialRampToValueAtTime(baseFreq * 2.5, now + 0.15);
    osc1.frequency.exponentialRampToValueAtTime(90, now + 1.2);

    gain1.gain.setValueAtTime(1.0, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 1.3);
    osc1.connect(gain1);
    gain1.connect(this.ctx.destination);
    osc1.start(now);
    osc1.stop(now + 1.3);

    // 2. High-frequency piercing screech
    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.type = 'square';
    osc2.frequency.setValueAtTime(900, now);
    osc2.frequency.linearRampToValueAtTime(2200, now + 0.2);
    osc2.frequency.exponentialRampToValueAtTime(200, now + 1.0);

    gain2.gain.setValueAtTime(0.8, now);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
    osc2.connect(gain2);
    gain2.connect(this.ctx.destination);
    osc2.start(now);
    osc2.stop(now + 1.1);

    // 3. Noise burst (buffer) for explosion / impact
    try {
      const bufferSize = this.ctx.sampleRate * 0.8;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      const whiteNoise = this.ctx.createBufferSource();
      whiteNoise.buffer = buffer;
      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.7, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.7);
      whiteNoise.connect(noiseGain);
      noiseGain.connect(this.ctx.destination);
      whiteNoise.start(now);
      whiteNoise.stop(now + 0.7);
    } catch {
      // ignore
    }
  }
}

export const sound = new SoundEngine();
