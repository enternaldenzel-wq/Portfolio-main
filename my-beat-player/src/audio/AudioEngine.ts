import type { AudioSourceMode, StemId, StemMetadata } from '../types';

export const STEM_ORDER: StemId[] = ['drums', 'bass', 'melodic', 'vocals'];

export const DEFAULT_STEMS_META: Record<StemId, StemMetadata> = {
  drums: {
    id: 'drums',
    code: '01',
    label: '01 DRUMS',
    fileName: null,
    loaded: false,
    muted: false,
    solo: false,
  },
  bass: {
    id: 'bass',
    code: '02',
    label: '02 BASS',
    fileName: null,
    loaded: false,
    muted: false,
    solo: false,
  },
  melodic: {
    id: 'melodic',
    code: '03',
    label: '03 MELODIC',
    fileName: null,
    loaded: false,
    muted: false,
    solo: false,
  },
  vocals: {
    id: 'vocals',
    code: '04',
    label: '04 VOCALS',
    fileName: null,
    loaded: false,
    muted: false,
    solo: false,
  },
};

export interface TelemetryFrame {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  masterTimeDomain: Float32Array;
  masterFrequency: Uint8Array;
  leftTimeDomain: Float32Array;
  rightTimeDomain: Float32Array;
  masterRms: number;
  masterPeakDb: number;
  leftPeakDb: number;
  rightPeakDb: number;
  bassRms: number;
  stereoCorrelation: number;
  stems: Record<
    StemId,
    {
      timeDomain: Float32Array;
      frequency: Uint8Array;
      rms: number;
      peakDb: number;
      active: boolean;
    }
  >;
}

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterBus: GainNode | null = null;
  private monitorGain: GainNode | null = null;
  private streamDest: MediaStreamAudioDestinationNode | null = null;

  // Master & Stereo Analysers
  private masterAnalyser: AnalyserNode | null = null;
  private splitter: ChannelSplitterNode | null = null;
  private leftAnalyser: AnalyserNode | null = null;
  private rightAnalyser: AnalyserNode | null = null;

  // Individual Stem Analysers & Gain nodes
  private stemAnalysers: Record<StemId, AnalyserNode | null> = {
    drums: null,
    bass: null,
    melodic: null,
    vocals: null,
  };
  private stemGains: Record<StemId, GainNode | null> = {
    drums: null,
    bass: null,
    melodic: null,
    vocals: null,
  };

  // Virtual 4-band stem filters when user is in Master Mode without discrete stems
  private virtualBandFilters: Record<StemId, BiquadFilterNode | null> = {
    drums: null,
    bass: null,
    melodic: null,
    vocals: null,
  };
  private virtualBandAnalysers: Record<StemId, AnalyserNode | null> = {
    drums: null,
    bass: null,
    melodic: null,
    vocals: null,
  };

  // Decoded AudioBuffers
  private masterBuffer: AudioBuffer | null = null;
  private stemBuffers: Record<StemId, AudioBuffer | null> = {
    drums: null,
    bass: null,
    melodic: null,
    vocals: null,
  };

  // Active playing source nodes
  private activeMasterSource: AudioBufferSourceNode | null = null;
  private activeStemSources: Partial<Record<StemId, AudioBufferSourceNode>> = {};

  // Transport state
  private mode: AudioSourceMode = 'master';
  private isPlaying = false;
  private startCtxTime = 0;
  private pauseOffset = 0;
  private loopEnabled = false;

  // Stem metadata state
  private stemsMeta: Record<StemId, StemMetadata> = structuredClone(DEFAULT_STEMS_META);
  private masterFileName: string | null = null;

  // Pre-allocated typed arrays for zero-allocation 60fps telemetry reads
  private readonly fftSize = 2048;
  private masterTimeData = new Float32Array(2048);
  private masterFreqData = new Uint8Array(1024);
  private leftTimeData = new Float32Array(2048);
  private rightTimeData = new Float32Array(2048);
  private stemTimeData: Record<StemId, Float32Array<ArrayBuffer>> = {
    drums: new Float32Array(2048),
    bass: new Float32Array(2048),
    melodic: new Float32Array(2048),
    vocals: new Float32Array(2048),
  };
  private stemFreqData: Record<StemId, Uint8Array<ArrayBuffer>> = {
    drums: new Uint8Array(1024),
    bass: new Uint8Array(1024),
    melodic: new Uint8Array(1024),
    vocals: new Uint8Array(1024),
  };

  private onTransportChange?: () => void;
  private onTrackEndedCallback?: () => void;

  constructor(onTransportChange?: () => void) {
    this.onTransportChange = onTransportChange;
  }

  public setOnTrackEnded(cb: (() => void) | undefined) {
    this.onTrackEndedCallback = cb;
  }

  public setLoop(loop: boolean) {
    this.loopEnabled = loop;
    if (this.activeMasterSource) {
      this.activeMasterSource.loop = loop;
    }
    for (const id of STEM_ORDER) {
      const src = this.activeStemSources[id];
      if (src) src.loop = loop;
    }
  }

  public getLoop(): boolean {
    return this.loopEnabled;
  }

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx({ sampleRate: 48000 });

      this.masterBus = this.ctx.createGain();
      this.masterBus.gain.value = 1.0;

      this.monitorGain = this.ctx.createGain();
      this.monitorGain.gain.value = 1.0;

      // Shared MediaStreamAudioDestinationNode for MP4 / WebM recording
      this.streamDest = this.ctx.createMediaStreamDestination();

      // Master AnalyserNode (fftSize = 2048, smoothingTimeConstant = 0.8)
      this.masterAnalyser = this.ctx.createAnalyser();
      this.masterAnalyser.fftSize = this.fftSize;
      this.masterAnalyser.smoothingTimeConstant = 0.8;

      // Stereo Splitter + Left/Right Analysers for Lissajous Phase Scope & L/R Peak Meters
      this.splitter = this.ctx.createChannelSplitter(2);
      this.leftAnalyser = this.ctx.createAnalyser();
      this.leftAnalyser.fftSize = this.fftSize;
      this.leftAnalyser.smoothingTimeConstant = 0.8;

      this.rightAnalyser = this.ctx.createAnalyser();
      this.rightAnalyser.fftSize = this.fftSize;
      this.rightAnalyser.smoothingTimeConstant = 0.8;

      // Route Master Bus -> Master Analyser -> Monitor & StreamDest
      this.masterBus.connect(this.masterAnalyser);
      this.masterAnalyser.connect(this.monitorGain);
      this.monitorGain.connect(this.ctx.destination);
      this.masterAnalyser.connect(this.streamDest);

      // Route Master Bus -> Stereo Splitter -> L/R Analysers
      this.masterBus.connect(this.splitter);
      this.splitter.connect(this.leftAnalyser, 0);
      this.splitter.connect(this.rightAnalyser, 1);

      // Initialize each of the 4 discrete Stem channels
      for (const id of STEM_ORDER) {
        const gain = this.ctx.createGain();
        gain.gain.value = 1.0;

        const analyser = this.ctx.createAnalyser();
        analyser.fftSize = this.fftSize;
        analyser.smoothingTimeConstant = 0.8;

        // Stem Source -> Stem Gain -> Stem Analyser -> Master Bus
        gain.connect(analyser);
        analyser.connect(this.masterBus);

        this.stemGains[id] = gain;
        this.stemAnalysers[id] = analyser;
      }

      // Initialize Virtual 4-Band Analysers from Master Bus (used when in Master Mode & viewing Mode B Channels)
      const bandConfigs: Record<StemId, { type: BiquadFilterType; freq: number; Q: number }> = {
        drums: { type: 'peaking', freq: 110, Q: 0.9 },
        bass: { type: 'lowpass', freq: 160, Q: 1.2 },
        melodic: { type: 'bandpass', freq: 950, Q: 0.8 },
        vocals: { type: 'highpass', freq: 2400, Q: 0.7 },
      };

      for (const id of STEM_ORDER) {
        const filter = this.ctx.createBiquadFilter();
        filter.type = bandConfigs[id].type;
        filter.frequency.value = bandConfigs[id].freq;
        filter.Q.value = bandConfigs[id].Q;

        const vAnalyser = this.ctx.createAnalyser();
        vAnalyser.fftSize = this.fftSize;
        vAnalyser.smoothingTimeConstant = 0.8;

        this.masterBus.connect(filter);
        filter.connect(vAnalyser);

        this.virtualBandFilters[id] = filter;
        this.virtualBandAnalysers[id] = vAnalyser;
      }
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  public getAudioStream(): MediaStream | null {
    this.ensureContext();
    return this.streamDest ? this.streamDest.stream : null;
  }

  public getSampleRate(): number {
    return this.ctx?.sampleRate ?? 48000;
  }

  public getMode(): AudioSourceMode {
    return this.mode;
  }

  public setMode(newMode: AudioSourceMode) {
    if (this.mode === newMode) return;
    const wasPlaying = this.isPlaying;
    const currentPos = this.getCurrentTime();
    this.stopSourcesOnly();
    this.mode = newMode;
    const maxDur = this.getDuration();
    this.pauseOffset = maxDur > 0 ? Math.min(currentPos, maxDur) : 0;
    if (wasPlaying && this.hasPlayableAudio()) {
      this.play();
    } else {
      this.isPlaying = false;
      this.onTransportChange?.();
    }
  }

  public getMasterFileName(): string | null {
    return this.masterFileName;
  }

  public getStemsMetadata(): Record<StemId, StemMetadata> {
    return this.stemsMeta;
  }

  public hasPlayableAudio(): boolean {
    if (this.mode === 'master') {
      return this.masterBuffer !== null;
    }
    return STEM_ORDER.some((id) => this.stemBuffers[id] !== null);
  }

  public getDuration(): number {
    if (this.mode === 'master') {
      return this.masterBuffer?.duration ?? 0;
    }
    let maxDuration = 0;
    for (const id of STEM_ORDER) {
      const buf = this.stemBuffers[id];
      if (buf && buf.duration > maxDuration) {
        maxDuration = buf.duration;
      }
    }
    return maxDuration;
  }

  public getCurrentTime(): number {
    const duration = this.getDuration();
    if (duration <= 0) return 0;
    if (!this.isPlaying || !this.ctx) {
      return Math.min(this.pauseOffset, duration);
    }
    const elapsed = this.ctx.currentTime - this.startCtxTime;
    if (this.loopEnabled) {
      return elapsed % duration;
    }
    return Math.min(elapsed, duration);
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public async loadMasterFile(file: File): Promise<void> {
    const ctx = this.ensureContext();
    const arrayBuffer = await file.arrayBuffer();
    const decoded = await ctx.decodeAudioData(arrayBuffer);
    const wasPlaying = this.isPlaying;
    this.pause();
    this.pauseOffset = 0;
    this.masterBuffer = decoded;
    this.masterFileName = file.name;
    this.mode = 'master';
    if (wasPlaying) {
      this.play();
    } else {
      this.onTransportChange?.();
    }
  }

  public async loadStemFile(stemId: StemId, file: File): Promise<void> {
    const ctx = this.ensureContext();
    const arrayBuffer = await file.arrayBuffer();
    const decoded = await ctx.decodeAudioData(arrayBuffer);
    const wasPlaying = this.isPlaying;
    this.pause();
    this.pauseOffset = 0;
    this.stemBuffers[stemId] = decoded;
    this.stemsMeta[stemId] = {
      ...this.stemsMeta[stemId],
      fileName: file.name,
      loaded: true,
    };
    this.mode = 'stems';
    this.updateStemGains();
    if (wasPlaying) {
      this.play();
    } else {
      this.onTransportChange?.();
    }
  }

  public toggleStemMute(stemId: StemId) {
    this.stemsMeta[stemId].muted = !this.stemsMeta[stemId].muted;
    this.updateStemGains();
    this.onTransportChange?.();
  }

  public toggleStemSolo(stemId: StemId) {
    this.stemsMeta[stemId].solo = !this.stemsMeta[stemId].solo;
    this.updateStemGains();
    this.onTransportChange?.();
  }

  private updateStemGains() {
    const anySolo = STEM_ORDER.some((id) => this.stemsMeta[id].solo);
    for (const id of STEM_ORDER) {
      const meta = this.stemsMeta[id];
      const gainNode = this.stemGains[id];
      if (!gainNode) continue;
      let audible = true;
      if (anySolo) {
        audible = meta.solo && !meta.muted;
      } else {
        audible = !meta.muted;
      }
      gainNode.gain.value = audible ? 1.0 : 0.0;
    }
  }

  private stopSourcesOnly() {
    if (this.activeMasterSource) {
      this.activeMasterSource.onended = null;
      try {
        this.activeMasterSource.stop();
        this.activeMasterSource.disconnect();
      } catch {
        // Ignore if already stopped
      }
      this.activeMasterSource = null;
    }

    for (const id of STEM_ORDER) {
      const src = this.activeStemSources[id];
      if (src) {
        src.onended = null;
        try {
          src.stop();
          src.disconnect();
        } catch {
          // Ignore
        }
        delete this.activeStemSources[id];
      }
    }
  }

  public play() {
    if (!this.hasPlayableAudio()) return;
    const ctx = this.ensureContext();
    this.stopSourcesOnly();

    const duration = this.getDuration();
    if (this.pauseOffset >= duration - 0.02) {
      this.pauseOffset = 0;
    }

    // Schedule synchronized start at exact AudioContext time
    const syncStartAt = ctx.currentTime + 0.015;
    this.startCtxTime = syncStartAt - this.pauseOffset;
    this.isPlaying = true;

    if (this.mode === 'master' && this.masterBuffer && this.masterBus) {
      const src = ctx.createBufferSource();
      src.buffer = this.masterBuffer;
      src.loop = this.loopEnabled;
      src.connect(this.masterBus);
      src.onended = () => {
        if (this.isPlaying && !this.loopEnabled) {
          this.isPlaying = false;
          this.pauseOffset = 0;
          this.onTransportChange?.();
          this.onTrackEndedCallback?.();
        }
      };
      src.start(syncStartAt, this.pauseOffset);
      this.activeMasterSource = src;
    } else if (this.mode === 'stems') {
      // Find longest stem to attach onended callback
      let longestStemId: StemId | null = null;
      let maxDur = 0;
      for (const id of STEM_ORDER) {
        const buf = this.stemBuffers[id];
        if (buf && buf.duration > maxDur) {
          maxDur = buf.duration;
          longestStemId = id;
        }
      }

      this.updateStemGains();

      for (const id of STEM_ORDER) {
        const buf = this.stemBuffers[id];
        const stemGain = this.stemGains[id];
        if (!buf || !stemGain) continue;

        if (this.pauseOffset < buf.duration) {
          const src = ctx.createBufferSource();
          src.buffer = buf;
          src.loop = this.loopEnabled;
          src.connect(stemGain);

          if (id === longestStemId) {
            src.onended = () => {
              if (this.isPlaying && !this.loopEnabled) {
                this.isPlaying = false;
                this.pauseOffset = 0;
                this.onTransportChange?.();
                this.onTrackEndedCallback?.();
              }
            };
          }

          // Start all 4 stems at the exact same AudioContext timestamp
          src.start(syncStartAt, this.pauseOffset);
          this.activeStemSources[id] = src;
        }
      }
    }

    this.onTransportChange?.();
  }

  public pause() {
    if (!this.isPlaying) return;
    this.pauseOffset = this.getCurrentTime();
    this.stopSourcesOnly();
    this.isPlaying = false;
    this.onTransportChange?.();
  }

  public togglePlay() {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  }

  public seek(seconds: number) {
    const duration = this.getDuration();
    const clamped = Math.max(0, Math.min(seconds, duration));
    const wasPlaying = this.isPlaying;
    this.stopSourcesOnly();
    this.isPlaying = false;
    this.pauseOffset = clamped;
    if (wasPlaying) {
      this.play();
    } else {
      this.onTransportChange?.();
    }
  }

  /**
   * Computes RMS and Peak dB from a time-domain Float32Array
   */
  private computeMetrics(samples: Float32Array): { rms: number; peakDb: number } {
    let sumSq = 0;
    let peak = 0;
    const len = samples.length;
    for (let i = 0; i < len; i++) {
      const v = samples[i];
      const abs = v < 0 ? -v : v;
      sumSq += v * v;
      if (abs > peak) peak = abs;
    }
    const rms = Math.sqrt(sumSq / len);
    const peakDb = peak > 0.00001 ? 20 * Math.log10(peak) : -60;
    return { rms, peakDb: Math.max(-60, Math.min(6, peakDb)) };
  }

  /**
   * Called inside the 60fps requestAnimationFrame loop.
   * Reads analyser nodes into pre-allocated typed arrays (zero heap allocations).
   */
  public getTelemetryFrame(): TelemetryFrame {
    if (this.masterAnalyser && this.leftAnalyser && this.rightAnalyser && this.isPlaying) {
      this.masterAnalyser.getFloatTimeDomainData(this.masterTimeData);
      this.masterAnalyser.getByteFrequencyData(this.masterFreqData);
      this.leftAnalyser.getFloatTimeDomainData(this.leftTimeData);
      this.rightAnalyser.getFloatTimeDomainData(this.rightTimeData);
    } else if (!this.isPlaying) {
      // Decay gracefully to zero when paused
      for (let i = 0; i < this.masterTimeData.length; i++) {
        this.masterTimeData[i] *= 0.82;
        this.leftTimeData[i] *= 0.82;
        this.rightTimeData[i] *= 0.82;
      }
      for (let i = 0; i < this.masterFreqData.length; i++) {
        this.masterFreqData[i] = Math.floor(this.masterFreqData[i] * 0.82);
      }
    }

    const masterMetrics = this.computeMetrics(this.masterTimeData);
    const leftMetrics = this.computeMetrics(this.leftTimeData);
    const rightMetrics = this.computeMetrics(this.rightTimeData);

    // Sub-bass / Kick energy (bins 1..10 ~ 23Hz to 230Hz)
    let bassSum = 0;
    for (let i = 1; i <= 10; i++) {
      bassSum += this.masterFreqData[i] / 255;
    }
    const bassRms = bassSum / 10;

    // Stereo phase correlation (-1 to +1)
    let dotLR = 0;
    let magL = 0;
    let magR = 0;
    for (let i = 0; i < this.leftTimeData.length; i += 2) {
      const l = this.leftTimeData[i];
      const r = this.rightTimeData[i];
      dotLR += l * r;
      magL += l * l;
      magR += r * r;
    }
    const denom = Math.sqrt(magL * magR);
    const stereoCorrelation = denom > 0.00001 ? dotLR / denom : 1.0;

    // Populate the 4 stem telemetry lanes
    const stemsTelemetry = {} as TelemetryFrame['stems'];
    for (const id of STEM_ORDER) {
      const useDiscreteStem = this.mode === 'stems';
      const analyser = useDiscreteStem
        ? this.stemAnalysers[id]
        : this.virtualBandAnalysers[id];

      if (analyser && this.isPlaying) {
        analyser.getFloatTimeDomainData(this.stemTimeData[id]);
        analyser.getByteFrequencyData(this.stemFreqData[id]);
      } else if (!this.isPlaying) {
        const td = this.stemTimeData[id];
        const fd = this.stemFreqData[id];
        for (let i = 0; i < td.length; i++) td[i] *= 0.82;
        for (let i = 0; i < fd.length; i++) fd[i] = Math.floor(fd[i] * 0.82);
      }

      const metrics = this.computeMetrics(this.stemTimeData[id]);
      const isStemActive =
        this.mode === 'stems'
          ? Boolean(this.stemBuffers[id]) &&
            !this.stemsMeta[id].muted &&
            (!STEM_ORDER.some((s) => this.stemsMeta[s].solo) || this.stemsMeta[id].solo)
          : Boolean(this.masterBuffer);

      stemsTelemetry[id] = {
        timeDomain: this.stemTimeData[id],
        frequency: this.stemFreqData[id],
        rms: metrics.rms,
        peakDb: metrics.peakDb,
        active: isStemActive,
      };
    }

    return {
      isPlaying: this.isPlaying,
      currentTime: this.getCurrentTime(),
      duration: this.getDuration(),
      masterTimeDomain: this.masterTimeData,
      masterFrequency: this.masterFreqData,
      leftTimeDomain: this.leftTimeData,
      rightTimeDomain: this.rightTimeData,
      masterRms: masterMetrics.rms,
      masterPeakDb: masterMetrics.peakDb,
      leftPeakDb: leftMetrics.peakDb,
      rightPeakDb: rightMetrics.peakDb,
      bassRms,
      stereoCorrelation,
      stems: stemsTelemetry,
    };
  }

  /**
   * Generates a crisp, stereo 8-bar hardware synth beat (128 BPM, F Minor)
   * into real AudioBuffers for all 4 stems AND the summed master track.
   * Allows immediate playback, stem soloing, phase-scope inspection, and MP4 export.
   */
  public async generateDemoProject(): Promise<void> {
    this.ensureContext();
    const sampleRate = 48000;
    const bpm = 128;
    const beatSec = 60 / bpm;
    const stepSec = beatSec / 4; // 16th note
    const totalBars = 8;
    const totalSteps = totalBars * 16;
    const duration = totalSteps * stepSec;
    const length = Math.ceil(duration * sampleRate);

    const createStereoBuffer = () => {
      const ctx = this.ensureContext();
      return ctx.createBuffer(2, length, sampleRate);
    };

    const drumsBuf = createStereoBuffer();
    const bassBuf = createStereoBuffer();
    const melodicBuf = createStereoBuffer();
    const vocalsBuf = createStereoBuffer();
    const masterBuf = createStereoBuffer();

    const dL = drumsBuf.getChannelData(0);
    const dR = drumsBuf.getChannelData(1);
    const bL = bassBuf.getChannelData(0);
    const bR = bassBuf.getChannelData(1);
    const mL = melodicBuf.getChannelData(0);
    const mR = melodicBuf.getChannelData(1);
    const vL = vocalsBuf.getChannelData(0);
    const vR = vocalsBuf.getChannelData(1);

    // F minor scale frequencies
    const midiToFreq = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
    const bassPatternMidi = [
      41, 41, 53, 41, 41, 44, 46, 48,
      39, 39, 51, 39, 39, 44, 46, 44,
      37, 37, 49, 37, 37, 41, 44, 46,
      40, 40, 52, 40, 43, 46, 48, 52,
    ];

    const arpMidi = [
      65, 68, 72, 77, 72, 68, 65, 72,
      63, 67, 70, 75, 70, 67, 63, 70,
      61, 65, 68, 73, 68, 65, 61, 68,
      64, 67, 72, 76, 72, 67, 64, 67,
    ];

    // Deterministic PRNG for snare/hat noise
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646 * 2 - 1;
    };

    for (let step = 0; step < totalSteps; step++) {
      const stepStartSample = Math.floor(step * stepSec * sampleRate);
      const stepInBar = step % 16;

      // 1. DRUMS: Punchy Kick on 0, 6, 10; Crisp Snare on 4, 12; Stereo Hats every 2 steps + 16th rolls
      const isKick = stepInBar === 0 || stepInBar === 6 || stepInBar === 10 || (step % 32 === 14);
      const isSnare = stepInBar === 4 || stepInBar === 12;
      const isOpenHat = stepInBar === 2 || stepInBar === 6 || stepInBar === 10 || stepInBar === 14;
      const isClosedHat = !isOpenHat;

      if (isKick) {
        const kickSamples = Math.floor(0.32 * sampleRate);
        let phase = 0;
        for (let i = 0; i < kickSamples && stepStartSample + i < length; i++) {
          const t = i / sampleRate;
          const freq = 48 + 135 * Math.exp(-t * 42);
          phase += (2 * Math.PI * freq) / sampleRate;
          const env = Math.exp(-t * 9.5);
          const click = t < 0.008 ? Math.sin(2 * Math.PI * 1200 * t) * (1 - t / 0.008) * 0.35 : 0;
          const sample = Math.tanh((Math.sin(phase) * env + click) * 1.35) * 0.78;
          dL[stepStartSample + i] += sample;
          dR[stepStartSample + i] += sample;
        }
      }

      if (isSnare) {
        const snareSamples = Math.floor(0.22 * sampleRate);
        for (let i = 0; i < snareSamples && stepStartSample + i < length; i++) {
          const t = i / sampleRate;
          const tone = Math.sin(2 * Math.PI * 195 * t) * Math.exp(-t * 28);
          const noise = rand() * Math.exp(-t * 17);
          const sL = (tone * 0.45 + noise * 0.65) * 0.65;
          const sR = (tone * 0.45 + rand() * Math.exp(-t * 17) * 0.65) * 0.65;
          dL[stepStartSample + i] += sL;
          dR[stepStartSample + i] += sR;
        }
      }

      if (isOpenHat || isClosedHat) {
        const hatDur = isOpenHat ? 0.14 : 0.045;
        const hatSamples = Math.floor(hatDur * sampleRate);
        const pan = (step % 2 === 0 ? -0.25 : 0.25);
        for (let i = 0; i < hatSamples && stepStartSample + i < length; i++) {
          const t = i / sampleRate;
          const env = Math.exp(-t * (isOpenHat ? 18 : 65));
          const metal =
            (Math.sin(2 * Math.PI * 6420 * t) +
              Math.sin(2 * Math.PI * 8150 * t) +
              rand() * 1.4) *
            0.22 *
            env;
          dL[stepStartSample + i] += metal * (1 - pan);
          dR[stepStartSample + i] += metal * (1 + pan);
        }
      }

      // 2. BASS: Stereo-widened FM / Reese Sub Bass
      const bassNote = bassPatternMidi[step % bassPatternMidi.length];
      const bassFreq = midiToFreq(bassNote);
      const bassSamples = Math.floor(stepSec * 0.92 * sampleRate);
      let bPhase1 = 0;
      let bPhase2 = 0;
      let bSubPhase = 0;
      for (let i = 0; i < bassSamples && stepStartSample + i < length; i++) {
        const t = i / sampleRate;
        const env = Math.min(1, t / 0.006) * Math.exp(-t * 6.5);
        bPhase1 += (2 * Math.PI * (bassFreq * 0.996)) / sampleRate;
        bPhase2 += (2 * Math.PI * (bassFreq * 1.004)) / sampleRate;
        bSubPhase += (2 * Math.PI * (bassFreq * 0.5)) / sampleRate;

        const sub = Math.sin(bSubPhase) * 0.55;
        const sawL = (bPhase1 % (2 * Math.PI)) / Math.PI - 1;
        const sawR = (bPhase2 % (2 * Math.PI)) / Math.PI - 1;
        const filtMod = Math.exp(-t * 14);
        const harmL = Math.tanh(sawL * (1.2 + filtMod * 2.0)) * 0.32;
        const harmR = Math.tanh(sawR * (1.2 + filtMod * 2.0)) * 0.32;

        bL[stepStartSample + i] += (sub + harmL) * env * 0.75;
        bR[stepStartSample + i] += (sub + harmR) * env * 0.75;
      }

      // 3. MELODIC: Crisp OP-1 style FM Pluck Arp with stereo ping-pong delay
      const arpNote = arpMidi[step % arpMidi.length];
      const arpFreq = midiToFreq(arpNote);
      const pluckSamples = Math.floor(stepSec * 1.75 * sampleRate);
      const stereoPan = Math.sin(step * 0.7) * 0.45;
      for (let i = 0; i < pluckSamples && stepStartSample + i < length; i++) {
        const t = i / sampleRate;
        const env = Math.min(1, t / 0.003) * Math.exp(-t * 9.5);
        const modIndex = 2.8 * Math.exp(-t * 22);
        const mod = Math.sin(2 * Math.PI * arpFreq * 2.0 * t) * modIndex;
        const carrier = Math.sin(2 * Math.PI * arpFreq * t + mod);
        const fifth = Math.sin(2 * Math.PI * arpFreq * 1.498 * t) * 0.25;
        const sig = (carrier + fifth) * env * 0.36;
        mL[stepStartSample + i] += sig * (1 - stereoPan);
        mR[stepStartSample + i] += sig * (1 + stereoPan);
      }

      // 4. VOCALS / SYNTH LEAD: Atmospheric Formant Choir & Lead Motif on steps 0, 3, 6, 12
      if (stepInBar === 0 || stepInBar === 3 || stepInBar === 6 || stepInBar === 12) {
        const leadNotes = [77, 75, 72, 68, 70, 72, 75, 80];
        const leadMidi = leadNotes[Math.floor(step / 2) % leadNotes.length];
        const leadFreq = midiToFreq(leadMidi);
        const voxSamples = Math.floor(stepSec * 2.8 * sampleRate);
        for (let i = 0; i < voxSamples && stepStartSample + i < length; i++) {
          const t = i / sampleRate;
          const attack = Math.min(1, t / 0.025);
          const release = Math.exp(-t * 3.8);
          const vibrato = Math.sin(2 * Math.PI * 5.5 * t) * 0.004;
          const f = leadFreq * (1 + vibrato);
          // Formant-like harmonics with stereo chorus phase offset
          const voxL =
            (Math.sin(2 * Math.PI * f * t) * 0.5 +
              Math.sin(2 * Math.PI * f * 2 * t + 0.4) * 0.3 +
              Math.sin(2 * Math.PI * f * 3 * t) * 0.18) *
            attack *
            release *
            0.34;
          const voxR =
            (Math.sin(2 * Math.PI * f * 1.003 * t + 0.6) * 0.5 +
              Math.sin(2 * Math.PI * f * 2.002 * t + 1.1) * 0.3 +
              Math.sin(2 * Math.PI * f * 2.998 * t + 0.3) * 0.18) *
            attack *
            release *
            0.34;
          vL[stepStartSample + i] += voxL;
          vR[stepStartSample + i] += voxR;
        }
      }
    }

    // Sum all 4 stems into Master buffer with soft-clip mastering limiter
    const masL = masterBuf.getChannelData(0);
    const masR = masterBuf.getChannelData(1);
    for (let i = 0; i < length; i++) {
      const sumL = dL[i] + bL[i] + mL[i] + vL[i];
      const sumR = dR[i] + bR[i] + mR[i] + vR[i];
      masL[i] = Math.tanh(sumL * 0.92);
      masR[i] = Math.tanh(sumR * 0.92);
    }

    this.stopSourcesOnly();
    this.isPlaying = false;
    this.pauseOffset = 0;

    this.masterBuffer = masterBuf;
    this.masterFileName = 'TP01_DEMO_MASTER_128BPM.wav';

    this.stemBuffers = {
      drums: drumsBuf,
      bass: bassBuf,
      melodic: melodicBuf,
      vocals: vocalsBuf,
    };

    const demoNames: Record<StemId, string> = {
      drums: '01_DRUMS_909_KIT.wav',
      bass: '02_BASS_REESE_SUB.wav',
      melodic: '03_MELODIC_OP1_ARP.wav',
      vocals: '04_VOCALS_FORMANT_LEAD.wav',
    };

    for (const id of STEM_ORDER) {
      this.stemsMeta[id] = {
        ...this.stemsMeta[id],
        fileName: demoNames[id],
        loaded: true,
        muted: false,
        solo: false,
      };
    }

    this.updateStemGains();
    this.onTransportChange?.();
  }
}
