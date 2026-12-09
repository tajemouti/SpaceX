"use client";

class TelemetrySoundscape {
  private ctx: AudioContext | null = null;
  private rumbleNode: AudioNode | null = null;
  private rumbleGain: GainNode | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  playBeep(frequency = 880, durationSec = 0.08, volume = 0.06): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);

    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationSec + 0.02);
  }

  playMilestoneChime(): void {
    this.playBeep(660, 0.1, 0.05);
    setTimeout(() => this.playBeep(990, 0.14, 0.055), 95);
  }

  startRumble(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.rumbleNode) return;

    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(110, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.045, ctx.currentTime + 0.6);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();

    this.rumbleNode = noise;
    this.rumbleGain = gain;
  }

  stopRumble(): void {
    if (!this.ctx || !this.rumbleNode || !this.rumbleGain) return;
    try {
      this.rumbleGain.gain.exponentialRampToValueAtTime(
        0.0001,
        this.ctx.currentTime + 0.25
      );
      const node = this.rumbleNode as AudioBufferSourceNode;
      setTimeout(() => {
        try {
          node.stop();
        } catch {
          // ignore already stopped
        }
      }, 280);
    } catch {
      // ignore audio teardown errors
    } finally {
      this.rumbleNode = null;
      this.rumbleGain = null;
    }
  }
}

export const telemetrySound = new TelemetrySoundscape();
