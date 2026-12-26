import type { POIId } from "@/lib/journey/types";

export type TimeOfDay = "day" | "sunset" | "night";

/**
 * Refined, velvety procedural Web Audio ambient engine for Petra VR walkthroughs.
 * Uses deep brownian desert breeze (double-stage low-pass < 260 Hz, zero harsh hiss)
 * and soft muted sandstone footsteps — no piercing oscillators or synthetic static.
 */
export class VRAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private breezeFilterA: BiquadFilterNode | null = null;
  private breezeFilterB: BiquadFilterNode | null = null;
  private breezeGain: GainNode | null = null;
  private enabled = false;
  private lastFootstepMs = 0;
  private poiId: POIId = "petra-siq";
  private timeOfDay: TimeOfDay = "day";
  private brownBuffer: AudioBuffer | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (this.ctx) return this.ctx;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    this.masterGain = master;

    // 6-second smooth brownian noise buffer for deep warm canyon air (zero high-freq hiss)
    const length = ctx.sampleRate * 6;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.018 * white) / 1.018;
      data[i] = lastOut * 2.2;
    }
    // Crossfade end into start for seamless looping
    const fadeSamples = Math.floor(ctx.sampleRate * 0.25);
    for (let i = 0; i < fadeSamples; i++) {
      const w = i / fadeSamples;
      data[length - fadeSamples + i] = data[length - fadeSamples + i] * (1 - w) + data[i] * w;
    }
    this.brownBuffer = buffer;

    const breezeSrc = ctx.createBufferSource();
    breezeSrc.buffer = buffer;
    breezeSrc.loop = true;

    const filterA = ctx.createBiquadFilter();
    filterA.type = "lowpass";
    filterA.frequency.value = 210;
    filterA.Q.value = 0.7;

    const filterB = ctx.createBiquadFilter();
    filterB.type = "lowpass";
    filterB.frequency.value = 260;
    filterB.Q.value = 0.5;

    // Very slow natural wind swell
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = "sine";
    lfo.frequency.value = 0.09;
    lfoGain.gain.value = 48;
    lfo.connect(lfoGain);
    lfoGain.connect(filterA.frequency);
    lfo.start();

    const breezeGain = ctx.createGain();
    breezeGain.gain.value = 0.2;

    breezeSrc.connect(filterA);
    filterA.connect(filterB);
    filterB.connect(breezeGain);
    breezeGain.connect(master);
    breezeSrc.start();

    this.breezeFilterA = filterA;
    this.breezeFilterB = filterB;
    this.breezeGain = breezeGain;
    this.applyAcoustics();
    return ctx;
  }

  private applyAcoustics() {
    if (!this.ctx || !this.breezeFilterA || !this.breezeFilterB || !this.breezeGain) return;
    const now = this.ctx.currentTime;
    const isNarrowGorge = this.poiId === "petra-siq";
    const isHighSummit = this.poiId === "petra-high-place-of-sacrifice" || this.poiId === "petra-monastery";

    const freqA = this.timeOfDay === "night" ? 135 : isNarrowGorge ? 160 : isHighSummit ? 245 : 195;
    const freqB = this.timeOfDay === "night" ? 185 : isHighSummit ? 290 : 240;
    const level = this.timeOfDay === "night" ? 0.14 : isHighSummit ? 0.24 : 0.18;

    this.breezeFilterA.frequency.setTargetAtTime(freqA, now, 0.55);
    this.breezeFilterB.frequency.setTargetAtTime(freqB, now, 0.55);
    this.breezeGain.gain.setTargetAtTime(level, now, 0.55);
  }

  setScene(poiId: POIId, timeOfDay: TimeOfDay) {
    this.poiId = poiId;
    this.timeOfDay = timeOfDay;
    this.applyAcoustics();
  }

  setEnabled(on: boolean) {
    this.enabled = on;
    if (on) {
      const ctx = this.ensureContext();
      if (!ctx || !this.masterGain) return;
      if (ctx.state === "suspended") void ctx.resume();
      this.masterGain.gain.setTargetAtTime(0.5, ctx.currentTime, 0.35);
    } else if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.25);
    }
  }

  triggerFootstep() {
    if (!this.enabled || !this.ctx || !this.masterGain || !this.brownBuffer) return;
    const nowMs = performance.now();
    if (nowMs - this.lastFootstepMs < 380) return;
    this.lastFootstepMs = nowMs;

    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Subtle muted warm sandstone step thud (no harsh high-band crunch)
    const src = ctx.createBufferSource();
    src.buffer = this.brownBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 340 + Math.random() * 60;
    filter.Q.value = 0.7;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.06, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now, Math.random() * 4.5, 0.18);
  }

  triggerTransitionWhoosh() {
    if (!this.enabled || !this.ctx || !this.masterGain || !this.brownBuffer) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.brownBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(140, now);
    filter.frequency.exponentialRampToValueAtTime(340, now + 0.4);
    filter.frequency.exponentialRampToValueAtTime(150, now + 0.9);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.3);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now, Math.random() * 3.0, 1.0);
  }

  dispose() {
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
      this.breezeFilterA = null;
      this.breezeFilterB = null;
      this.breezeGain = null;
    }
  }
}
