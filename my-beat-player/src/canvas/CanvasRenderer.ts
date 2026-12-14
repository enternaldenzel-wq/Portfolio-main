import { STEM_ORDER, type TelemetryFrame } from '../audio/AudioEngine';
import {
  ASPECT_RATIOS,
  THEME_PRESETS,
  VISUAL_MODE_LIBRARY,
  type StemId,
  type StemMetadata,
  type ThemeColors,
  type VisualizerConfig,
} from '../types';

export class CanvasRenderer {
  private grainCanvas: HTMLCanvasElement;
  private frameCount = 0;

  // Smoothed state for zero-jitter animations & peak-hold meters (outside React state)
  private smoothedBass = 0;
  private smoothedMid = 0;
  private smoothedHigh = 0;
  private masterPeakHold = -60;
  private masterPeakHoldTimer = 0;
  private leftPeakHold = -60;
  private leftPeakHoldTimer = 0;
  private rightPeakHold = -60;
  private rightPeakHoldTimer = 0;
  private smoothedCorr = 1.0;

  private stemPeakHolds: Record<StemId, number> = {
    drums: -60,
    bass: -60,
    melodic: -60,
    vocals: -60,
  };
  private stemPeakTimers: Record<StemId, number> = {
    drums: 0,
    bass: 0,
    melodic: 0,
    vocals: 0,
  };

  private spectrumPeakHolds = new Float32Array(64);
  private vortexPhase = 0;

  constructor() {
    this.grainCanvas = document.createElement('canvas');
    this.grainCanvas.width = 180;
    this.grainCanvas.height = 180;
    this.generateGrainTile();
  }

  private generateGrainTile() {
    const gctx = this.grainCanvas.getContext('2d');
    if (!gctx) return;
    const imgData = gctx.createImageData(180, 180);
    const data = imgData.data;
    let seed = 90901;
    for (let i = 0; i < data.length; i += 4) {
      seed = (seed * 16807) % 2147483647;
      const val = (seed & 1) === 0 ? 255 : 0;
      const alpha = ((seed >> 3) & 31) + 8;
      data[i] = val;
      data[i + 1] = val;
      data[i + 2] = val;
      data[i + 3] = alpha;
    }
    gctx.putImageData(imgData, 0, 0);
  }

  private resolveTheme(config: VisualizerConfig): ThemeColors {
    if (config.themePreset === 'obsidian') {
      return THEME_PRESETS.obsidian;
    }
    if (config.themePreset === 'paper') {
      return THEME_PRESETS.paper;
    }
    if (config.themePreset === 'crimson') {
      return THEME_PRESETS.crimson;
    }
    const isLight = this.isHexLight(config.customBg);
    return {
      background: config.customBg || '#0D0D0F',
      surface: isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.045)',
      foreground: config.customFg || '#F4F4F6',
      muted: isLight ? 'rgba(20,20,20,0.58)' : 'rgba(244,244,246,0.56)',
      border: isLight ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.18)',
      accent: config.customAccent || '#FF5500',
      gridAlpha: isLight ? 0.2 : 0.14,
    };
  }

  private isHexLight(hex: string): boolean {
    const clean = hex.replace('#', '');
    if (clean.length !== 6) return false;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return lum > 0.55;
  }

  public formatTimecode(seconds: number): string {
    if (!Number.isFinite(seconds) || seconds < 0) seconds = 0;
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 100);
    const mm = String(mins).padStart(2, '0');
    const ss = String(secs).padStart(2, '0');
    const cc = String(ms).padStart(2, '0');
    return `${mm}:${ss}:${cc}`;
  }

  private updatePeakHolds(telemetry: TelemetryFrame) {
    if (telemetry.masterPeakDb >= this.masterPeakHold) {
      this.masterPeakHold = telemetry.masterPeakDb;
      this.masterPeakHoldTimer = 35;
    } else if (this.masterPeakHoldTimer > 0) {
      this.masterPeakHoldTimer--;
    } else {
      this.masterPeakHold = Math.max(-60, this.masterPeakHold - 0.55);
    }

    if (telemetry.leftPeakDb >= this.leftPeakHold) {
      this.leftPeakHold = telemetry.leftPeakDb;
      this.leftPeakHoldTimer = 35;
    } else if (this.leftPeakHoldTimer > 0) {
      this.leftPeakHoldTimer--;
    } else {
      this.leftPeakHold = Math.max(-60, this.leftPeakHold - 0.55);
    }

    if (telemetry.rightPeakDb >= this.rightPeakHold) {
      this.rightPeakHold = telemetry.rightPeakDb;
      this.rightPeakHoldTimer = 35;
    } else if (this.rightPeakHoldTimer > 0) {
      this.rightPeakHoldTimer--;
    } else {
      this.rightPeakHold = Math.max(-60, this.rightPeakHold - 0.55);
    }

    for (const id of STEM_ORDER) {
      const db = telemetry.stems[id].peakDb;
      if (db >= this.stemPeakHolds[id]) {
        this.stemPeakHolds[id] = db;
        this.stemPeakTimers[id] = 35;
      } else if (this.stemPeakTimers[id] > 0) {
        this.stemPeakTimers[id]--;
      } else {
        this.stemPeakHolds[id] = Math.max(-60, this.stemPeakHolds[id] - 0.55);
      }
    }

    // Smooth bass, mid, high energy
    const targetBass = telemetry.bassRms;
    if (targetBass > this.smoothedBass) {
      this.smoothedBass = this.smoothedBass * 0.52 + targetBass * 0.48;
    } else {
      this.smoothedBass = this.smoothedBass * 0.88 + targetBass * 0.12;
    }

    let midSum = 0;
    for (let i = 16; i < 90; i++) midSum += telemetry.masterFrequency[i] / 255;
    const targetMid = midSum / 74;
    this.smoothedMid = this.smoothedMid * 0.8 + targetMid * 0.2;

    let highSum = 0;
    for (let i = 90; i < 320; i++) highSum += telemetry.masterFrequency[i] / 255;
    const targetHigh = highSum / 230;
    this.smoothedHigh = this.smoothedHigh * 0.78 + targetHigh * 0.22;

    this.vortexPhase += 0.018 + this.smoothedBass * 0.065;
    this.smoothedCorr = this.smoothedCorr * 0.88 + telemetry.stereoCorrelation * 0.12;
  }

  public renderFrame(
    ctx: CanvasRenderingContext2D,
    config: VisualizerConfig,
    telemetry: TelemetryFrame,
    stemsMeta: Record<StemId, StemMetadata>,
    coverImage: HTMLImageElement | null
  ) {
    this.frameCount++;
    this.updatePeakHolds(telemetry);

    const spec = ASPECT_RATIOS[config.aspectRatio];
    const W = spec.width;
    const H = spec.height;
    const theme = this.resolveTheme(config);

    ctx.save();

    // 1. Solid Canvas Background
    ctx.fillStyle = theme.background;
    ctx.fillRect(0, 0, W, H);

    // Check if the current mode uses full-bleed art/generative canvas vs. the TP-01 hardware chassis frame
    if (config.visualMode === 'vortex') {
      this.drawModeVortex(ctx, W, H, config, telemetry, theme, coverImage);
    } else if (config.visualMode === 'cineblur') {
      this.drawModeCineBlur(ctx, W, H, config, telemetry, theme, coverImage);
    } else if (config.visualMode === 'swissgrid') {
      this.drawModeSwissGrid(ctx, W, H, config, telemetry, theme, coverImage);
    } else if (config.visualMode === 'zine') {
      this.drawModeZine(ctx, W, H, config, telemetry, theme, coverImage);
    } else {
      // Hardware modes: 'single', 'channels', 'dual'
      if (config.showGrid) {
        this.drawBackgroundGrid(ctx, W, H, theme);
      }

      const pad = Math.round(Math.min(W, H) * 0.042);
      const headerH = 68;
      const footerH = 88;
      const frameX = pad;
      const frameY = pad;
      const frameW = W - pad * 2;
      const frameH = H - pad * 2;

      this.drawHardwareChrome(ctx, frameX, frameY, frameW, frameH, headerH, footerH, config, telemetry, theme);

      const contentX = frameX;
      const contentY = frameY + headerH;
      const contentW = frameW;
      const contentH = frameH - headerH - footerH;

      if (config.visualMode === 'single') {
        this.drawModeSingle(ctx, contentX, contentY, contentW, contentH, config, telemetry, theme, coverImage);
      } else if (config.visualMode === 'channels') {
        this.drawModeChannels(
          ctx,
          contentX,
          contentY,
          contentW,
          contentH,
          config,
          telemetry,
          stemsMeta,
          theme,
          coverImage
        );
      } else {
        this.drawModeDual(ctx, contentX, contentY, contentW, contentH, config, telemetry, theme, coverImage);
      }
    }

    // 5. Optional CRT Scanline & Film Grain Post-Processing Overlays
    if (config.crtOverlay || config.filmGrain) {
      this.drawPostOverlays(ctx, W, H, config);
    }

    ctx.restore();
  }

  private drawCoverImageFullBleed(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    img: HTMLImageElement
  ) {
    const imgW = img.naturalWidth || img.width;
    const imgH = img.naturalHeight || img.height;
    if (!imgW || !imgH) return;
    const scale = Math.max(w / imgW, h / imgH);
    const drawW = imgW * scale;
    const drawH = imgH * scale;
    const dx = x + (w - drawW) / 2;
    const dy = y + (h - drawH) / 2;
    ctx.drawImage(img, dx, dy, drawW, drawH);
  }

  /**
   * ============================================================================
   * MODE 04 // KARMAN VORTEX FLOW (Inspired by Reference Image 1)
   * Grainy monochrome fluid streamlines & stippled particles parting around a
   * central acoustic void sphere with swirling boundary eddies & wave floor.
   * ============================================================================
   */
  private drawModeVortex(
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    config: VisualizerConfig,
    telemetry: TelemetryFrame,
    theme: ThemeColors,
    coverImage: HTMLImageElement | null
  ) {
    ctx.save();

    // Deep pitch-black or theme background
    ctx.fillStyle = theme.background;
    ctx.fillRect(0, 0, W, H);

    const cx = W * 0.5;
    const cy = H * 0.48;
    const baseR = Math.min(W, H) * 0.235;
    const voidR = baseR * (1 + this.smoothedBass * 0.18 * config.bassReactivity);

    // 1. Top Static Turbulence Band (like the grainy band at top of Image 1)
    const topBandY = H * 0.04;
    const topBandH = H * 0.12;
    ctx.strokeStyle = theme.foreground;
    for (let row = 0; row < 28; row++) {
      const ry = topBandY + (row / 27) * topBandH;
      const rowAlpha = Math.sin((row / 27) * Math.PI) * (0.28 + this.smoothedHigh * 0.45);
      ctx.globalAlpha = rowAlpha;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 12) {
        const bin = ((x * 3 + row * 17) % 128) + 20;
        const fVal = (telemetry.masterFrequency[bin] || 0) / 255;
        const jitter =
          Math.sin(x * 0.04 + this.vortexPhase * 2 + row) * (3 + fVal * 11 * config.waveformGain);
        if (x === 0) ctx.moveTo(x, ry + jitter);
        else ctx.lineTo(x, ry + jitter);
      }
      ctx.stroke();
    }

    // 2. Bottom Perspective Acoustic Wave Floor (like the stippled floor at bottom of Image 1)
    const floorTop = H * 0.75;
    const floorH = H * 0.2;
    const numFloorLines = 34;
    for (let i = 0; i < numFloorLines; i++) {
      const t = i / (numFloorLines - 1);
      const fy = floorTop + Math.pow(t, 1.35) * floorH;
      ctx.globalAlpha = (0.18 + (1 - t) * 0.55) * (0.7 + this.smoothedBass * 0.3);
      ctx.strokeStyle = theme.foreground;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 10) {
        const normX = (x - cx) / (W * 0.5);
        const sampleIdx = Math.floor(((x / W) * 512) % telemetry.masterTimeDomain.length);
        const wave = telemetry.masterTimeDomain[sampleIdx] * 18 * config.waveformGain * (1 - t * 0.5);
        const arch = Math.cos(normX * Math.PI * 0.8) * (12 * (1 - t));
        const py = fy - arch + wave;
        if (x === 0) ctx.moveTo(x, py);
        else ctx.lineTo(x, py);
      }
      ctx.stroke();
    }

    // Perspective radial ribs on the floor
    ctx.globalAlpha = 0.22;
    for (let r = -12; r <= 12; r++) {
      const topX = cx + r * (W * 0.025);
      const botX = cx + r * (W * 0.068);
      ctx.beginPath();
      ctx.moveTo(topX, floorTop + 8);
      ctx.quadraticCurveTo(
        (topX + botX) * 0.5 + Math.sin(this.vortexPhase + r) * 14,
        floorTop + floorH * 0.5,
        botX,
        floorTop + floorH
      );
      ctx.stroke();
    }

    // 3. Laminar Flow Streamlines Parting Around Central Void Sphere + Vortex Eddies
    // Define 5 boundary vortex centers around the sphere rim (matching Image 1's eddies)
    const eddies = [
      { angle: -Math.PI * 0.32, radiusOffset: 1.02, size: baseR * 0.22, spin: 1.4 }, // Top-right main spiral vortex
      { angle: -Math.PI * 0.68, radiusOffset: 1.04, size: baseR * 0.16, spin: -1.1 }, // Top-left eddy
      { angle: Math.PI * 0.92, radiusOffset: 1.05, size: baseR * 0.24, spin: 1.6 }, // Mid-left shear vortex
      { angle: Math.PI * 0.08, radiusOffset: 1.04, size: baseR * 0.23, spin: -1.5 }, // Mid-right shear vortex
      { angle: Math.PI * 0.72, radiusOffset: 1.06, size: baseR * 0.25, spin: -1.8 }, // Bottom-left wake vortex
    ];

    const numStreams = 46;
    const streamSpan = voidR * 2.55;

    for (let s = 0; s < numStreams; s++) {
      const normS = (s / (numStreams - 1)) * 2 - 1; // -1 to +1
      const y0 = normS * (streamSpan * 0.5);
      const distRatio = Math.abs(normS);

      ctx.beginPath();
      const steps = 140;
      for (let k = 0; k <= steps; k++) {
        const px = (k / steps) * W;
        const dx = px - cx;

        // Potential flow streamline deflection around cylinder of radius voidR
        const r2 = dx * dx + y0 * y0;
        const minR2 = voidR * voidR * 0.92;
        let deflectedY = cy + y0;

        if (r2 > 1) {
          const factor = 1 + (voidR * voidR) / Math.max(minR2, r2);
          deflectedY = cy + y0 * factor;
        }

        // Add acoustic wave & boundary shear turbulence near the cylinder rim
        const rimDist = Math.abs(Math.sqrt(dx * dx + (deflectedY - cy) ** 2) - voidR);
        const shearEnv = Math.exp(-rimDist / (baseR * 0.35));
        const sampleIdx = (k * 7 + s * 13) % telemetry.masterTimeDomain.length;
        const audioMod =
          telemetry.masterTimeDomain[sampleIdx] *
          28 *
          config.waveformGain *
          (0.25 + shearEnv * 1.15);

        const curlWave =
          Math.sin(dx * 0.035 - this.vortexPhase * 2.2 + s * 0.5) *
          shearEnv *
          (14 + this.smoothedBass * 26);

        const py = deflectedY + audioMod + curlWave;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }

      const isRimLine = distRatio < 0.55;
      ctx.strokeStyle = isRimLine && this.smoothedBass > 0.62 ? theme.accent : theme.foreground;
      ctx.globalAlpha = isRimLine ? 0.68 : 0.24;
      ctx.lineWidth = isRimLine ? 1.6 : 1.0;
      ctx.stroke();
    }

    // 4. Draw Tight Spiral Eddies at Boundary Shear Points (Karman Vortices)
    eddies.forEach((eddy, idx) => {
      const ex = cx + Math.cos(eddy.angle) * (voidR * eddy.radiusOffset);
      const ey = cy + Math.sin(eddy.angle) * (voidR * eddy.radiusOffset);
      const maxSpiralR = eddy.size * (0.85 + this.smoothedBass * 0.45 + this.smoothedMid * 0.3);

      ctx.save();
      ctx.strokeStyle = idx === 0 && this.smoothedBass > 0.58 ? theme.accent : theme.foreground;
      ctx.lineWidth = 1.5;

      const turns = 4.5;
      const points = 90;
      for (let arm = 0; arm < 2; arm++) {
        ctx.beginPath();
        for (let p = 0; p <= points; p++) {
          const frac = p / points;
          const theta =
            frac * turns * Math.PI * 2 * Math.sign(eddy.spin) +
            this.vortexPhase * eddy.spin * 1.8 +
            arm * Math.PI;
          const rad = Math.pow(frac, 0.85) * maxSpiralR;
          const sx = ex + Math.cos(theta) * rad;
          const sy = ey + Math.sin(theta) * (rad * 0.78);
          if (p === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.globalAlpha = 0.75 - arm * 0.25;
        ctx.stroke();
      }
      ctx.restore();
    });

    // 5. Central Dark Void Sphere (with optional ghostly high-contrast cover art or faint horizontal scan filaments)
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, voidR * 0.96, 0, Math.PI * 2);
    ctx.fillStyle = theme.background;
    ctx.fill();
    ctx.clip();

    if (coverImage && coverImage.complete && coverImage.naturalWidth > 0) {
      ctx.globalAlpha = 0.22 + this.smoothedBass * 0.2;
      this.drawCoverImageFullBleed(
        ctx,
        cx - voidR,
        cy - voidR,
        voidR * 2,
        voidR * 2,
        coverImage
      );
      ctx.globalAlpha = 1.0;
    }

    // Faint internal horizontal acoustic filaments inside the dark sphere (matching Image 1)
    ctx.strokeStyle = theme.foreground;
    for (let line = -7; line <= 7; line++) {
      const ly = cy + line * (voidR * 0.11);
      ctx.globalAlpha = 0.14 + (line % 2 === 0 ? 0.12 : 0);
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(cx - voidR, ly);
      ctx.lineTo(cx + voidR, ly);
      ctx.stroke();
    }
    ctx.restore();

    // Bright shear halo along the bottom & sides of the void sphere
    ctx.save();
    ctx.strokeStyle = theme.foreground;
    ctx.globalAlpha = 0.82;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(cx, cy, voidR * 0.98, Math.PI * 0.12, Math.PI * 0.88);
    ctx.stroke();
    ctx.restore();

    // 6. Minimalist Etched Telemetry Overlay (Top & Bottom corners)
    const pad = Math.round(Math.min(W, H) * 0.045);
    ctx.globalAlpha = 0.9;
    ctx.font = '700 15px "JetBrains Mono", monospace';
    ctx.fillStyle = theme.foreground;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`${config.trackTitle.toUpperCase()}  //  ${config.bpm} BPM`, pad, pad);

    ctx.textAlign = 'right';
    ctx.fillStyle = theme.muted;
    ctx.fillText(this.formatTimecode(telemetry.currentTime), W - pad, pad);

    ctx.textBaseline = 'bottom';
    ctx.textAlign = 'left';
    ctx.fillText(config.producerTag.toUpperCase(), pad, H - pad);

    ctx.textAlign = 'right';
    ctx.fillStyle = theme.accent;
    ctx.fillText(`VORTEX.RMS // ${(this.smoothedBass * 100).toFixed(0)}%`, W - pad, H - pad);

    ctx.restore();
  }

  /**
   * ============================================================================
   * MODE 05 // CINE SHUTTER BLUR (Inspired by Reference Image 2)
   * Wong Kar-Wai / Christopher Doyle step-printed motion trails, diagonal
   * sodium-vapor tunnel light streaks, warm halation bloom & cinema HUD.
   * ============================================================================
   */
  private drawModeCineBlur(
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    config: VisualizerConfig,
    telemetry: TelemetryFrame,
    theme: ThemeColors,
    coverImage: HTMLImageElement | null
  ) {
    ctx.save();

    // 1. Deep Crimson / Noir Base Coat
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#380506');
    bgGrad.addColorStop(0.55, '#680C0E');
    bgGrad.addColorStop(1, '#1B0304');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    const bassKick = this.smoothedBass * config.bassReactivity;
    const ghostLayers = 7;

    // 2. Step-Printed Shutter-Drag Echo Layers (Multi-frame motion smear)
    for (let g = ghostLayers - 1; g >= 0; g--) {
      const ratio = g / ghostLayers;
      const offsetX = -g * (14 + bassKick * 38) + Math.sin(this.vortexPhase + g) * 8;
      const offsetY = g * (4 + bassKick * 12);
      const scale = 1.04 + g * 0.018 + bassKick * 0.04;

      ctx.save();
      ctx.globalAlpha = g === 0 ? 0.86 : (1 - ratio) * 0.28;
      ctx.translate(W / 2 + offsetX, H / 2 + offsetY);
      ctx.scale(scale, scale);
      ctx.translate(-W / 2, -H / 2);

      if (coverImage && coverImage.complete && coverImage.naturalWidth > 0) {
        this.drawCoverImageFullBleed(ctx, 0, 0, W, H, coverImage);
      } else {
        this.drawProceduralNightDriveScene(ctx, W, H, bassKick, g);
      }
      ctx.restore();
    }

    // 3. Crimson / Amber Cinema Color Wash (Multiply + Screen Halation)
    ctx.save();
    const tintGrad = ctx.createRadialGradient(
      W * 0.35,
      H * 0.45,
      W * 0.05,
      W * 0.5,
      H * 0.5,
      Math.max(W, H) * 0.85
    );
    tintGrad.addColorStop(0, 'rgba(255, 95, 25, 0.22)');
    tintGrad.addColorStop(0.5, 'rgba(185, 16, 20, 0.38)');
    tintGrad.addColorStop(1, 'rgba(18, 2, 4, 0.72)');
    ctx.fillStyle = tintGrad;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    // 4. Diagonal Anamorphic Sodium-Vapor Tunnel Light Streaks (Top-Left & Windshield Glint)
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const numStreaks = 6;
    for (let i = 0; i < numStreaks; i++) {
      const bin = 12 + i * 14;
      const energy = (telemetry.masterFrequency[bin] || 0) / 255;
      const streakX = -W * 0.1 + ((this.frameCount * (4 + i) + i * 220) % (W * 0.75));
      const streakY = H * (0.03 + i * 0.028);
      const len = W * (0.38 + energy * 0.35);

      ctx.save();
      ctx.translate(streakX, streakY);
      ctx.rotate(0.42); // ~24 degree tunnel ceiling streak angle

      const streakGrad = ctx.createLinearGradient(0, 0, len, 0);
      streakGrad.addColorStop(0, 'rgba(255, 120, 30, 0)');
      streakGrad.addColorStop(0.35, `rgba(255, 185, 95, ${0.28 + energy * 0.55})`);
      streakGrad.addColorStop(0.65, `rgba(255, 240, 190, ${0.42 + energy * 0.5})`);
      streakGrad.addColorStop(1, 'rgba(255, 90, 20, 0)');

      ctx.fillStyle = streakGrad;
      ctx.fillRect(0, -10 - energy * 12, len, 20 + energy * 24);
      ctx.restore();
    }
    ctx.restore();

    // 5. Ribbon Oscilloscope Light Trail Across Lower Frame
    const waveY = H * 0.79;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let pass = 0; pass < 3; pass++) {
      ctx.beginPath();
      const td = telemetry.masterTimeDomain;
      const count = 512;
      for (let i = 0; i < count; i++) {
        const px = (i / (count - 1)) * W;
        const sample = td[i * 2] * 75 * config.waveformGain;
        const py = waveY + sample + pass * 5;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle =
        pass === 0
          ? 'rgba(255, 230, 175, 0.92)'
          : pass === 1
            ? 'rgba(255, 95, 25, 0.65)'
            : 'rgba(220, 20, 20, 0.35)';
      ctx.lineWidth = pass === 0 ? 2.5 : 6 + pass * 4;
      ctx.stroke();
    }
    ctx.restore();

    // 6. Wong Kar-Wai Style Editorial Subtitles & Timecode Stamp
    const pad = Math.round(Math.min(W, H) * 0.055);
    ctx.fillStyle = '#FFF6E8';
    ctx.font = '700 15px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`SHUTTER // 1/8s STEP-PRINT   ·   ${config.bpm} BPM`, pad, pad);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#FFB366';
    ctx.fillText(`REC // ${this.formatTimecode(telemetry.currentTime)}`, W - pad, pad);

    // Lower-left title & poetic subtitle
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.font = '800 48px "Inter", sans-serif';
    ctx.fillStyle = '#FFF6E8';
    ctx.fillText(config.trackTitle.toUpperCase(), pad, H - pad - 34);

    ctx.font = 'italic 500 18px "JetBrains Mono", monospace';
    ctx.fillStyle = '#FFB366';
    ctx.fillText(
      `${config.producerTag}  —  "${config.editorialSubtext || 'built for those who never blend in'}"`,
      pad,
      H - pad
    );

    // Unused theme reference suppressed
    void theme;

    ctx.restore();
  }

  private drawProceduralNightDriveScene(
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    bassKick: number,
    ghostIdx: number
  ) {
    ctx.save();
    // Procedural sleek sports car cabin & windshield reflection inspired by Image 2
    const carY = H * 0.38;
    const carH = H * 0.52;

    // Car roof & hood silhouette in glowing crimson
    const bodyGrad = ctx.createLinearGradient(0, carY, 0, carY + carH);
    bodyGrad.addColorStop(0, '#E82C2A');
    bodyGrad.addColorStop(0.35, '#B31217');
    bodyGrad.addColorStop(1, '#3D0406');

    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(-W * 0.05, carY + carH * 0.52);
    ctx.lineTo(W * 0.38, carY + carH * 0.04);
    ctx.lineTo(W * 0.92, carY + carH * 0.02);
    ctx.lineTo(W * 1.05, carY + carH * 0.48);
    ctx.lineTo(W * 1.05, H);
    ctx.lineTo(-W * 0.05, H);
    ctx.closePath();
    ctx.fill();

    // Dark side window frame
    ctx.fillStyle = '#160405';
    ctx.beginPath();
    ctx.moveTo(W * 0.44, carY + carH * 0.09);
    ctx.lineTo(W * 0.88, carY + carH * 0.08);
    ctx.lineTo(W * 0.96, carY + carH * 0.46);
    ctx.lineTo(W * 0.32, carY + carH * 0.48);
    ctx.closePath();
    ctx.fill();

    // Glowing diagonal windshield reflection streaks (amber/gold)
    if (ghostIdx < 3) {
      const winGrad = ctx.createLinearGradient(W * 0.02, carY + carH * 0.5, W * 0.45, carY);
      winGrad.addColorStop(0, 'rgba(255, 195, 110, 0.85)');
      winGrad.addColorStop(0.5, 'rgba(255, 130, 50, 0.65)');
      winGrad.addColorStop(1, 'rgba(255, 70, 20, 0.05)');
      ctx.fillStyle = winGrad;
      ctx.beginPath();
      ctx.moveTo(0, carY + carH * 0.5);
      ctx.lineTo(W * 0.39, carY + carH * 0.05);
      ctx.lineTo(W * 0.52, carY + carH * 0.08);
      ctx.lineTo(W * 0.14, carY + carH * 0.52);
      ctx.closePath();
      ctx.fill();
    }

    // Warm rim-lit driver profile silhouette inside cabin
    const headX = W * 0.69 + bassKick * 12;
    const headY = carY + carH * 0.25;
    const headR = Math.min(W, H) * 0.075;
    const rimGrad = ctx.createRadialGradient(
      headX - headR * 0.4,
      headY,
      headR * 0.1,
      headX,
      headY,
      headR * 1.4
    );
    rimGrad.addColorStop(0, '#FFB067');
    rimGrad.addColorStop(0.35, '#C8321E');
    rimGrad.addColorStop(1, '#120203');
    ctx.fillStyle = rimGrad;
    ctx.beginPath();
    ctx.arc(headX, headY, headR, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  /**
   * ============================================================================
   * MODE 06 // SWISS SLIT-SCAN GRID (Inspired by Reference Image 3)
   * Full-bleed studio visual divided by a crisp 4x4 / 4x5 architectural grid
   * with 4-point star vertex flares, solid maroon knockout typography cells,
   * and vertical slit-scan edge slices on the right column.
   * ============================================================================
   */
  private drawModeSwissGrid(
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    config: VisualizerConfig,
    telemetry: TelemetryFrame,
    theme: ThemeColors,
    coverImage: HTMLImageElement | null
  ) {
    ctx.save();

    const cols = 4;
    const rows = H > W * 1.1 ? 5 : 4;
    const cellW = W / cols;
    const cellH = H / rows;
    const bassScale = 1 + this.smoothedBass * 0.055 * config.bassReactivity;

    // 1. Base Full-Bleed Portrait / Cover Art (or Procedural Studio Crimson Backdrop)
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(bassScale, bassScale);
    ctx.translate(-W / 2, -H / 2);

    if (coverImage && coverImage.complete && coverImage.naturalWidth > 0) {
      this.drawCoverImageFullBleed(ctx, 0, 0, W, H, coverImage);
    } else {
      this.drawProceduralCrimsonStudioBackdrop(ctx, W, H, telemetry, config);
    }
    ctx.restore();

    // 2. Right-Column Vertical Slit-Scan / Pixel-Repeat Stretch Effect (matching right edge of Image 3)
    const slitStartX = W - cellW * 0.82;
    const numSlices = 14;
    const sliceW = (W - slitStartX) / numSlices;
    for (let s = 0; s < numSlices; s++) {
      const sx = slitStartX + s * sliceW;
      const bin = 4 + s * 6;
      const energy = (telemetry.masterFrequency[bin] || 0) / 255;
      const shiftY = (s % 2 === 0 ? 1 : -1) * energy * 28 * config.bassReactivity;

      ctx.save();
      ctx.beginPath();
      ctx.rect(sx, 0, sliceW + 1, H);
      ctx.clip();

      // Draw shifted vertical slice with subtle shadow edge
      ctx.translate(-s * 6 * (0.4 + this.smoothedBass), shiftY);
      if (coverImage && coverImage.complete && coverImage.naturalWidth > 0) {
        this.drawCoverImageFullBleed(ctx, 0, 0, W, H, coverImage);
      } else {
        this.drawProceduralCrimsonStudioBackdrop(ctx, W, H, telemetry, config);
      }

      const sliceShadow = ctx.createLinearGradient(sx, 0, sx + sliceW, 0);
      sliceShadow.addColorStop(0, 'rgba(35, 2, 4, 0.55)');
      sliceShadow.addColorStop(1, 'rgba(255, 60, 50, 0.08)');
      ctx.fillStyle = sliceShadow;
      ctx.fillRect(sx - 50, -50, sliceW + 100, H + 100);
      ctx.restore();
    }

    // 3. Solid Knockout Modular Grid Cells (like the "red" and "line" boxes in Image 3)
    const titleWords = (config.trackTitle || 'RED LINE')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    const word1 = (titleWords[0] || 'red').toLowerCase();
    const word2 = (titleWords[1] || 'line').toLowerCase();

    const box1Col = 2;
    const box1Row = rows === 5 ? 2 : 1;
    const box2Col = 1;
    const box2Row = rows === 5 ? 3 : 2;

    const knockoutColor =
      config.themePreset === 'paper'
        ? '#1A1917'
        : config.themePreset === 'obsidian'
          ? '#111115'
          : '#43070B';

    // Draw Knockout Box 1 (right-middle)
    ctx.fillStyle = knockoutColor;
    ctx.fillRect(box1Col * cellW, box1Row * cellH, cellW, cellH);
    ctx.fillStyle = '#F7F2EB';
    ctx.font = `500 ${Math.round(cellW * 0.22)}px "Inter", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(word1, (box1Col + 0.5) * cellW, (box1Row + 0.5) * cellH);

    // Draw Knockout Box 2 (left-lower)
    ctx.fillStyle = knockoutColor;
    ctx.fillRect(box2Col * cellW, box2Row * cellH, cellW, cellH);
    ctx.fillStyle = '#F7F2EB';
    ctx.fillText(word2, (box2Col + 0.5) * cellW, (box2Row + 0.5) * cellH);

    // 4. Live Oscilloscope Cell inside Grid (Col 0, Row box2Row)
    ctx.save();
    const scopeX = 0;
    const scopeY = box2Row * cellH;
    ctx.beginPath();
    const td = telemetry.masterTimeDomain;
    for (let i = 0; i < 256; i++) {
      const px = scopeX + 18 + (i / 255) * (cellW - 36);
      const py = scopeY + cellH * 0.5 + td[i * 4] * (cellH * 0.28) * config.waveformGain;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // 5. Full-Bleed Architectural Hairline Grid + 4-Point Star Intersection Flares (✦)
    ctx.strokeStyle = 'rgba(255, 245, 245, 0.52)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let c = 1; c < cols; c++) {
      ctx.moveTo(c * cellW, 0);
      ctx.lineTo(c * cellW, H);
    }
    for (let r = 1; r < rows; r++) {
      ctx.moveTo(0, r * cellH);
      ctx.lineTo(W, r * cellH);
    }
    ctx.stroke();

    // Draw 4-point star nodes at every interior grid vertex
    const starSize = 8 + this.smoothedBass * 7;
    for (let c = 1; c < cols; c++) {
      for (let r = 1; r < rows; r++) {
        this.drawFourPointStar(ctx, c * cellW, r * cellH, starSize, '#FFFFFF');
      }
    }

    // 6. Editorial Swiss Typography Placed Inside Specific Grid Cells (matching Image 3)
    ctx.fillStyle = 'rgba(255, 248, 248, 0.92)';
    const microFont = Math.max(15, Math.round(cellW * 0.075));
    ctx.font = `400 ${microFont}px "Inter", sans-serif`;

    // Top row micro-labels: "2026" | "RAW" | "ICON"
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText('2026', cellW * 0.22, cellH * 0.45);
    ctx.textAlign = 'center';
    ctx.fillText(`${config.bpm} BPM`, cellW * 2.0, cellH * 0.45);
    ctx.textAlign = 'right';
    ctx.fillText(config.musicalKey.toUpperCase(), W - cellW * 0.22, cellH * 0.45);

    // Poetic multi-line editorial copy in Col 1, Row box1Row
    const copyFont = Math.max(18, Math.round(cellW * 0.105));
    ctx.font = `400 ${copyFont}px "Inter", sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const copyLines = ['breaking', 'the silence', 'of the', 'streets'];
    copyLines.forEach((line, i) => {
      ctx.fillText(line, cellW * 1.06, box1Row * cellH + 18 + i * (copyFont * 1.15));
    });

    // Right-aligned editorial copy in Col 2, Row box2Row
    const rightLines = (config.editorialSubtext || 'built for those who never blend in')
      .split(/\s+/)
      .reduce<string[]>((acc, word, i) => {
        const lineIdx = Math.floor(i / 2);
        acc[lineIdx] = acc[lineIdx] ? `${acc[lineIdx]} ${word}` : word;
        return acc;
      }, [])
      .slice(0, 4);

    ctx.textAlign = 'right';
    rightLines.forEach((line, i) => {
      ctx.fillText(
        line,
        cellW * 2.94,
        (box2Row + 1) * cellH - 18 - (rightLines.length - 1 - i) * (copyFont * 1.15)
      );
    });

    // Bottom row: Producer Tag on Left, Large "energy" / Timecode on Right
    const botY = H - cellH * 0.42;
    ctx.font = `400 ${microFont}px "Inter", sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(config.producerTag.toUpperCase(), cellW * 0.22, botY);

    ctx.font = `500 ${Math.round(cellW * 0.19)}px "Inter", sans-serif`;
    ctx.textAlign = 'right';
    ctx.fillText(this.formatTimecode(telemetry.currentTime), cellW * 3.15, botY);

    void theme;
    ctx.restore();
  }

  private drawFourPointStar(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    color: string
  ) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    const inner = radius * 0.22;
    ctx.moveTo(cx, cy - radius);
    ctx.quadraticCurveTo(cx + inner, cy - inner, cx + radius, cy);
    ctx.quadraticCurveTo(cx + inner, cy + inner, cx, cy + radius);
    ctx.quadraticCurveTo(cx - inner, cy + inner, cx - radius, cy);
    ctx.quadraticCurveTo(cx - inner, cy - inner, cx, cy - radius);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private drawProceduralCrimsonStudioBackdrop(
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    telemetry: TelemetryFrame,
    config: VisualizerConfig
  ) {
    ctx.save();
    const grad = ctx.createRadialGradient(
      W * 0.45,
      H * 0.38,
      W * 0.05,
      W * 0.5,
      H * 0.5,
      Math.max(W, H) * 0.78
    );
    grad.addColorStop(0, '#C82228');
    grad.addColorStop(0.55, '#7A0E13');
    grad.addColorStop(1, '#2D0406');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Bold studio subject silhouette + reactive acoustic halo rings
    const cx = W * 0.46;
    const cy = H * 0.46;
    const r = Math.min(W, H) * (0.28 + this.smoothedBass * 0.06 * config.bassReactivity);

    // Dark studio torso / shoulders silhouette
    ctx.fillStyle = '#140809';
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.42, r * 0.55, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(cx, cy + r * 0.65, r * 1.15, r * 0.95, -0.08, Math.PI, Math.PI * 2);
    ctx.fill();

    // Sleek visor sunglasses reflection
    ctx.strokeStyle = '#FF4438';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.2, cy - r * 0.4, r * 0.22, r * 0.09, -0.15, 0, Math.PI * 2);
    ctx.ellipse(cx + r * 0.22, cy - r * 0.44, r * 0.22, r * 0.09, -0.15, 0, Math.PI * 2);
    ctx.stroke();

    void telemetry;
    ctx.restore();
  }

  /**
   * ============================================================================
   * MODE 07 // ZINE LOOKBOOK COLLAGE (Inspired by Reference Image 4)
   * Oversized "cre*ate" display masthead with spinning asterisk, jagged torn-paper
   * collage cutout with crimson offset shadow, background calligraphic curves,
   * magazine center-fold creases, and corner scotch tape.
   * ============================================================================
   */
  private drawModeZine(
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    config: VisualizerConfig,
    telemetry: TelemetryFrame,
    theme: ThemeColors,
    coverImage: HTMLImageElement | null
  ) {
    ctx.save();

    // 1. Distressed Editorial Zine Background
    const isDefaultObsidian = config.themePreset === 'obsidian';
    const zineBg = isDefaultObsidian ? '#8E1D20' : theme.background;
    const zineInk = isDefaultObsidian ? '#F4EFE6' : theme.foreground;
    const zineShadow = isDefaultObsidian ? '#D92323' : theme.accent;

    const bgGrad = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.1, W * 0.5, H * 0.5, Math.max(W, H) * 0.75);
    bgGrad.addColorStop(0, zineBg);
    bgGrad.addColorStop(1, '#4A0D0F');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. Background Sweeping Calligraphic Loops (matching dark script loops in Image 4)
    ctx.save();
    ctx.strokeStyle = 'rgba(20, 8, 8, 0.42)';
    ctx.lineWidth = 4.5;
    for (let loop = 0; loop < 3; loop++) {
      const yOff = H * (0.45 + loop * 0.09);
      const waveShift = Math.sin(this.vortexPhase + loop) * 35 * (0.5 + this.smoothedBass);
      ctx.beginPath();
      ctx.moveTo(-W * 0.1, yOff);
      ctx.bezierCurveTo(
        W * 0.25,
        yOff - H * 0.22 + waveShift,
        W * 0.75,
        yOff + H * 0.22 - waveShift,
        W * 1.1,
        yOff - H * 0.08
      );
      ctx.stroke();
    }
    ctx.restore();

    // 3. Oversized Masthead Typography ("cre*ate" / Track Title + "*lookbook")
    const padX = Math.round(W * 0.045);
    const mastheadY = H * 0.045;
    const cleanTitle = (config.trackTitle || 'create')
      .replace(/[^a-zA-Z0-9]/g, '')
      .toLowerCase()
      .slice(0, 9) || 'create';

    const mastheadFontSize = Math.round(W * 0.235);
    ctx.save();
    ctx.font = `900 ${mastheadFontSize}px "Inter", sans-serif`;
    ctx.fillStyle = zineInk;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(cleanTitle, W * 0.5, mastheadY);

    // Iconic 6-spoke Zine Asterisk (*) above the center of the masthead that rotates & pulses on bass hits
    const astX = W * 0.5;
    const astY = mastheadY + mastheadFontSize * 0.14;
    const astR = mastheadFontSize * (0.22 + this.smoothedBass * 0.045);
    this.drawZineAsterisk(ctx, astX, astY, astR, zineInk, this.vortexPhase * 0.35);

    // Subtitle left: "*lookbook"
    const subY = mastheadY + mastheadFontSize * 0.88;
    const subFontSize = Math.max(22, Math.round(W * 0.044));
    ctx.font = `800 ${subFontSize}px "Inter", sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(`*${config.musicalKey.toLowerCase()} · ${config.bpm}bpm`, padX, subY);

    // Subtitle right: two-line manifesto
    const noteFontSize = Math.max(13, Math.round(W * 0.017));
    ctx.font = `500 ${noteFontSize}px "Inter", sans-serif`;
    ctx.textAlign = 'right';
    ctx.fillText(
      config.editorialSubtext || 'Not everything has to make sense',
      W - padX,
      subY + 4
    );
    ctx.fillText('Some things just have to feel right', W - padX, subY + 4 + noteFontSize * 1.25);
    ctx.restore();

    // 4. Central Torn-Paper Collage Cutout with Offset Crimson Drop-Shadow
    const cutoutCX = W * 0.5;
    const cutoutCY = H * 0.56;
    const cutoutRX = W * 0.25 * (1 + this.smoothedBass * 0.05 * config.bassReactivity);
    const cutoutRY = H * 0.32 * (1 + this.smoothedBass * 0.05 * config.bassReactivity);

    // Layer A: Offset Red Drop-Shadow Cutout (kicks right/down on bass hits)
    const shadowOffsetX = 22 + this.smoothedBass * 24;
    const shadowOffsetY = 12 + this.smoothedBass * 14;
    this.drawTornPaperPolygon(ctx, cutoutCX + shadowOffsetX, cutoutCY + shadowOffsetY, cutoutRX, cutoutRY, 1.02);
    ctx.fillStyle = zineShadow;
    ctx.fill();

    // Layer B: Rough White Torn-Paper Border
    const tearMargin = 14;
    this.drawTornPaperPolygon(ctx, cutoutCX, cutoutCY, cutoutRX + tearMargin, cutoutRY + tearMargin, 1.0);
    ctx.fillStyle = zineInk;
    ctx.fill();

    // Layer C: Clipped Inner Artwork / Subject inside Torn Cutout
    ctx.save();
    this.drawTornPaperPolygon(ctx, cutoutCX, cutoutCY, cutoutRX, cutoutRY, 0.96);
    ctx.clip();

    const boxX = cutoutCX - cutoutRX * 1.15;
    const boxY = cutoutCY - cutoutRY * 1.15;
    const boxW = cutoutRX * 2.3;
    const boxH = cutoutRY * 2.3;

    if (coverImage && coverImage.complete && coverImage.naturalWidth > 0) {
      this.drawCoverImageFullBleed(ctx, boxX, boxY, boxW, boxH, coverImage);
    } else {
      // Procedural high-contrast editorial graphic inside cutout
      ctx.fillStyle = '#181414';
      ctx.fillRect(boxX, boxY, boxW, boxH);

      // Leopard / halftone warm ring + oscilloscope trace inside cutout
      ctx.strokeStyle = zineShadow;
      ctx.lineWidth = 4;
      for (let r = 1; r <= 4; r++) {
        ctx.beginPath();
        ctx.arc(cutoutCX, cutoutCY - cutoutRY * 0.15, (cutoutRX * 0.22) * r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Live high-gain waveform across the cutout center
      ctx.beginPath();
      const td = telemetry.masterTimeDomain;
      for (let i = 0; i < 256; i++) {
        const px = boxX + (i / 255) * boxW;
        const py = cutoutCY + td[i * 4] * (cutoutRY * 0.45) * config.waveformGain;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = zineInk;
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    ctx.restore();

    // 5. Distressed Magazine Center-Fold Crease Lines & Corner Scotch Tape
    ctx.save();
    // Horizontal & Vertical fold creases
    ctx.strokeStyle = 'rgba(255, 250, 240, 0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, H * 0.5);
    ctx.lineTo(W, H * 0.5);
    ctx.moveTo(W * 0.5, 0);
    ctx.lineTo(W * 0.5, H);
    ctx.stroke();

    // Translucent diagonal Scotch tape strips at Top-Right and Bottom-Left corners
    this.drawScotchTape(ctx, W - 75, 45, 190, 52, 0.55);
    this.drawScotchTape(ctx, 65, H - 45, 190, 52, 0.48);
    ctx.restore();

    // 6. Editorial Footer Credits & Running Timecode
    const footY = H - Math.round(H * 0.032);
    const footFont = Math.max(15, Math.round(W * 0.02));
    ctx.font = `700 ${footFont}px "Inter", sans-serif`;
    ctx.fillStyle = zineInk;
    ctx.textBaseline = 'bottom';
    ctx.textAlign = 'left';
    ctx.fillText(`By ${config.producerTag}™`, padX, footY);

    ctx.textAlign = 'right';
    ctx.fillText(`${this.formatTimecode(telemetry.currentTime)}  ·  STUDIO`, W - padX, footY);

    ctx.restore();
  }

  private drawZineAsterisk(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    color: string,
    rotation: number
  ) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation);
    ctx.fillStyle = color;
    const spokes = 5;
    const barW = radius * 0.34;
    for (let i = 0; i < spokes; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / spokes);
      ctx.fillRect(-barW / 2, -radius, barW, radius * 1.1);
      ctx.restore();
    }
    ctx.restore();
  }

  private drawTornPaperPolygon(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    jaggedScale: number
  ) {
    const vertices = 88;
    ctx.beginPath();
    for (let i = 0; i <= vertices; i++) {
      const theta = (i / vertices) * Math.PI * 2;
      // Deterministic organic tear contour (head + shoulders + waist silhouette with fibrous paper jitter)
      const silhouetteMod =
        1 +
        0.12 * Math.cos(theta * 2) -
        0.08 * Math.sin(theta * 3) +
        0.05 * Math.cos(theta * 5);
      const tearJitter =
        (Math.sin(i * 19.7) * 0.025 + Math.cos(i * 43.3) * 0.018) * jaggedScale;
      const radX = rx * (silhouetteMod + tearJitter);
      const radY = ry * (silhouetteMod + tearJitter);
      const px = cx + Math.cos(theta) * radX;
      const py = cy + Math.sin(theta) * radY;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  private drawScotchTape(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    w: number,
    h: number,
    angle: number
  ) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.fillStyle = 'rgba(255, 252, 245, 0.22)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.restore();
  }

  private drawBackgroundGrid(
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    theme: ThemeColors
  ) {
    ctx.save();
    ctx.strokeStyle = theme.border;
    ctx.globalAlpha = theme.gridAlpha * 0.65;
    ctx.lineWidth = 1;

    const step = 54;
    ctx.beginPath();
    for (let x = step; x < W; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
    }
    for (let y = step; y < H; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  private drawCrosshair(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    size: number,
    color: string
  ) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - size, cy);
    ctx.lineTo(cx + size, cy);
    ctx.moveTo(cx, cy - size);
    ctx.lineTo(cx, cy + size);
    ctx.stroke();
    ctx.restore();
  }

  private drawHardwareChrome(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    headerH: number,
    footerH: number,
    config: VisualizerConfig,
    telemetry: TelemetryFrame,
    theme: ThemeColors
  ) {
    ctx.save();

    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, h);

    const chOffset = 14;
    this.drawCrosshair(ctx, x - chOffset, y - chOffset, 6, theme.muted);
    this.drawCrosshair(ctx, x + w + chOffset, y - chOffset, 6, theme.muted);
    this.drawCrosshair(ctx, x - chOffset, y + h + chOffset, 6, theme.muted);
    this.drawCrosshair(ctx, x + w + chOffset, y + h + chOffset, 6, theme.muted);

    ctx.beginPath();
    ctx.moveTo(x, y + headerH);
    ctx.lineTo(x + w, y + headerH);
    ctx.moveTo(x, y + h - footerH);
    ctx.lineTo(x + w, y + h - footerH);
    ctx.stroke();

    const padX = 24;
    const headerMidY = y + headerH / 2;

    ctx.fillStyle = telemetry.isPlaying ? theme.accent : theme.muted;
    ctx.beginPath();
    ctx.arc(x + padX + 5, headerMidY, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '600 15px "JetBrains Mono", monospace';
    ctx.fillStyle = theme.foreground;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    const presetMeta = VISUAL_MODE_LIBRARY.find((m) => m.id === config.visualMode);
    const modeLabel = presetMeta ? `${presetMeta.code} // ${presetMeta.name}` : 'MODE // SINGLE';
    ctx.fillText(`${config.serialCode}  ·  ${modeLabel}`, x + padX + 20, headerMidY);

    ctx.textAlign = 'right';
    ctx.fillStyle = theme.muted;
    const spec = ASPECT_RATIOS[config.aspectRatio];
    const rightMeta = `${config.bpm} BPM  //  KEY: ${config.musicalKey}  //  ${spec.sublabel} 60FPS`;
    ctx.fillText(rightMeta, x + w - padX, headerMidY);

    const progressRatio =
      telemetry.duration > 0 ? Math.min(1, Math.max(0, telemetry.currentTime / telemetry.duration)) : 0;

    const progY = y + h - footerH;
    ctx.fillStyle = theme.accent;
    ctx.fillRect(x, progY - 2, w * progressRatio, 4);

    const playheadX = x + w * progressRatio;
    ctx.fillStyle = theme.foreground;
    ctx.fillRect(playheadX - 1, progY - 6, 2, 12);

    const footerMidY = y + h - footerH / 2;

    ctx.textAlign = 'left';
    ctx.font = '600 14px "JetBrains Mono", monospace';
    ctx.fillStyle = theme.muted;
    ctx.fillText('PRODUCER //', x + padX, footerMidY - 11);

    ctx.font = '700 18px "JetBrains Mono", monospace';
    ctx.fillStyle = theme.foreground;
    ctx.fillText(config.producerTag.toUpperCase() || 'UNSPECIFIED UNIT', x + padX, footerMidY + 11);

    if (w >= 960) {
      ctx.textAlign = 'center';
      ctx.font = '500 13px "JetBrains Mono", monospace';
      ctx.fillStyle = theme.muted;
      const busStr =
        config.audioSourceMode === 'stems'
          ? 'BUS: 4-CHANNEL DISCRETE STEMS'
          : 'BUS: STEREO MASTER (48kHz / 32-BIT FLOAT)';
      ctx.fillText(busStr, x + w * 0.5, footerMidY);
    }

    ctx.textAlign = 'right';
    ctx.font = '500 13px "JetBrains Mono", monospace';
    ctx.fillStyle = theme.muted;
    ctx.fillText(`TOTAL ${this.formatTimecode(telemetry.duration)}`, x + w - padX, footerMidY - 14);

    ctx.font = '700 26px "JetBrains Mono", monospace';
    ctx.fillStyle = telemetry.isPlaying ? theme.accent : theme.foreground;
    ctx.fillText(this.formatTimecode(telemetry.currentTime), x + w - padX, footerMidY + 11);

    ctx.restore();
  }

  private drawModeSingle(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    config: VisualizerConfig,
    telemetry: TelemetryFrame,
    theme: ThemeColors,
    coverImage: HTMLImageElement | null
  ) {
    ctx.save();
    const isLandscape = w > h * 1.15;

    if (isLandscape) {
      const pad = 36;
      const artSize = Math.min(h - pad * 2, Math.floor(w * 0.42));
      const artX = x + pad;
      const artY = y + Math.floor((h - artSize) / 2);

      this.drawReactiveCoverArt(ctx, artX, artY, artSize, config, telemetry, theme, coverImage);

      const divX = artX + artSize + pad;
      ctx.strokeStyle = theme.border;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(divX, y);
      ctx.lineTo(divX, y + h);
      ctx.stroke();

      const rightX = divX + pad;
      const rightW = x + w - rightX - pad;
      let curY = y + pad;

      this.drawTrackTitleBlock(ctx, rightX, curY, rightW, config, telemetry, theme);
      curY += 140;

      const meterH = 96;
      const scopeH = Math.max(180, y + h - pad - meterH - 24 - curY);
      this.drawOscilloscopeBox(
        ctx,
        rightX,
        curY,
        rightW,
        scopeH,
        telemetry.masterTimeDomain,
        telemetry.masterPeakDb,
        config.waveformGain,
        'MASTER OSCILLOSCOPE // 2048 SAMPLES',
        theme
      );

      curY += scopeH + 24;
      this.drawStereoPeakMeterBox(ctx, rightX, curY, rightW, meterH, telemetry, theme);
    } else {
      const isTall = h > w * 1.2;
      const pad = isTall ? 40 : 28;
      const artRatio = isTall ? 0.44 : 0.41;
      const artSize = Math.min(w - pad * 2, Math.floor(h * artRatio));
      const artX = x + Math.floor((w - artSize) / 2);
      const artY = y + pad;

      this.drawReactiveCoverArt(ctx, artX, artY, artSize, config, telemetry, theme, coverImage);

      let curY = artY + artSize + (isTall ? 36 : 22);
      const innerX = x + pad;
      const innerW = w - pad * 2;

      this.drawTrackTitleBlock(ctx, innerX, curY, innerW, config, telemetry, theme);
      curY += isTall ? 132 : 102;

      const meterH = isTall ? 104 : 78;
      const gap = isTall ? 24 : 16;
      const scopeH = Math.max(110, y + h - pad - meterH - gap - curY);

      this.drawOscilloscopeBox(
        ctx,
        innerX,
        curY,
        innerW,
        scopeH,
        telemetry.masterTimeDomain,
        telemetry.masterPeakDb,
        config.waveformGain,
        'OSCILLOSCOPE // TIME DOMAIN',
        theme
      );

      curY += scopeH + gap;
      this.drawStereoPeakMeterBox(ctx, innerX, curY, innerW, meterH, telemetry, theme);
    }

    ctx.restore();
  }

  private drawReactiveCoverArt(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    config: VisualizerConfig,
    telemetry: TelemetryFrame,
    theme: ThemeColors,
    coverImage: HTMLImageElement | null
  ) {
    ctx.save();

    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, size, size);

    const bassScale = 1 + this.smoothedBass * 0.048 * config.bassReactivity;
    const cx = x + size / 2;
    const cy = y + size / 2;
    const innerPad = 10;
    const innerSize = size - innerPad * 2;

    ctx.save();
    ctx.beginPath();
    ctx.rect(x + innerPad, y + innerPad, innerSize, innerSize);
    ctx.clip();

    ctx.translate(cx, cy);
    ctx.scale(bassScale, bassScale);
    ctx.translate(-cx, -cy);

    if (coverImage && coverImage.complete && coverImage.naturalWidth > 0) {
      this.drawCoverImageFullBleed(ctx, x + innerPad, y + innerPad, innerSize, innerSize, coverImage);
    } else {
      this.drawProceduralCoverArt(ctx, x + innerPad, y + innerPad, innerSize, config, telemetry, theme);
    }

    ctx.restore();

    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillStyle = theme.muted;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`BASS.RMS // ${(this.smoothedBass * 100).toFixed(0)}%`, x + 18, y + 18);

    ctx.textAlign = 'right';
    ctx.fillText(`ZOOM // ${bassScale.toFixed(3)}x`, x + size - 18, y + 18);

    ctx.restore();
  }

  private drawProceduralCoverArt(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    config: VisualizerConfig,
    telemetry: TelemetryFrame,
    theme: ThemeColors
  ) {
    ctx.save();
    ctx.fillStyle = theme.surface;
    ctx.fillRect(x, y, size, size);

    const cx = x + size / 2;
    const cy = y + size / 2;
    const maxR = size * 0.38;

    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 1.2;
    const numTicks = 48;
    for (let i = 0; i < numTicks; i++) {
      const angle = (i / numTicks) * Math.PI * 2 + this.frameCount * 0.002;
      const r1 = maxR * 0.82;
      const r2 = i % 4 === 0 ? maxR * 0.96 : maxR * 0.88;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
      ctx.lineTo(cx + Math.cos(angle) * r2, cy + Math.sin(angle) * r2);
      ctx.stroke();
    }

    const rings = 5;
    for (let r = 1; r <= rings; r++) {
      const binIdx = r * 6;
      const energy = (telemetry.masterFrequency[binIdx] || 0) / 255;
      const radius = (maxR / rings) * r * (0.92 + energy * 0.14);

      ctx.strokeStyle = r === rings ? theme.accent : theme.foreground;
      ctx.globalAlpha = r === rings ? 0.85 : 0.22 + energy * 0.45;
      ctx.lineWidth = r === rings ? 2 : 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    const coreR = 14 + this.smoothedBass * 34;
    ctx.fillStyle = theme.accent;
    ctx.beginPath();
    ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, cy);
    ctx.lineTo(x + size, cy);
    ctx.moveTo(cx, y);
    ctx.lineTo(cx, y + size);
    ctx.stroke();

    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.fillStyle = theme.foreground;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`TP-01 // AUDIO TELEMETRY`, x + 16, y + size - 14);

    ctx.textAlign = 'right';
    ctx.fillStyle = theme.accent;
    ctx.fillText(`${config.bpm} BPM`, x + size - 16, y + size - 14);

    ctx.restore();
  }

  private drawTrackTitleBlock(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    config: VisualizerConfig,
    telemetry: TelemetryFrame,
    theme: ThemeColors
  ) {
    ctx.save();

    ctx.font = '600 13px "JetBrains Mono", monospace';
    ctx.fillStyle = theme.accent;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`TRACK // ${config.producerTag.toUpperCase()}`, x, y);

    ctx.textAlign = 'right';
    ctx.fillStyle = theme.muted;
    ctx.fillText(`TC // ${this.formatTimecode(telemetry.currentTime)}`, x + w, y);

    const titleStr = (config.trackTitle || 'UNTITLED BEAT').toUpperCase();
    let fontSize = 42;
    ctx.font = `800 ${fontSize}px "Inter", sans-serif`;
    while (ctx.measureText(titleStr).width > w && fontSize > 22) {
      fontSize -= 2;
      ctx.font = `800 ${fontSize}px "Inter", sans-serif`;
    }
    ctx.fillStyle = theme.foreground;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(titleStr, x, y + 24);

    const subY = y + 24 + fontSize + 12;
    ctx.font = '500 14px "JetBrains Mono", monospace';
    ctx.fillStyle = theme.muted;
    const peakStr = telemetry.masterPeakDb <= -59 ? '-INF dB' : `${telemetry.masterPeakDb.toFixed(1)} dB`;
    ctx.fillText(
      `KEY: ${config.musicalKey}   ·   TEMPO: ${config.bpm} BPM   ·   PEAK: ${peakStr}`,
      x,
      subY
    );

    ctx.restore();
  }

  private drawOscilloscopeBox(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    samples: Float32Array,
    peakDb: number,
    gain: number,
    title: string,
    theme: ThemeColors,
    accentLine = false
  ) {
    ctx.save();

    ctx.fillStyle = theme.surface;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, h);

    const midY = y + h / 2;
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.moveTo(x, midY);
    ctx.lineTo(x + w, midY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillStyle = theme.muted;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(title, x + 14, y + 10);

    ctx.textAlign = 'right';
    const dbText = peakDb <= -59 ? '-INF dBFS' : `${peakDb >= 0 ? '+' : ''}${peakDb.toFixed(1)} dBFS`;
    ctx.fillStyle = peakDb > -1.5 ? theme.accent : theme.muted;
    ctx.fillText(dbText, x + w - 14, y + 10);

    let triggerOffset = 0;
    const searchLimit = Math.min(512, samples.length - 512);
    for (let i = 1; i < searchLimit; i++) {
      if (samples[i - 1] < 0 && samples[i] >= 0) {
        triggerOffset = i;
        break;
      }
    }

    const drawCount = Math.min(1024, samples.length - triggerOffset);
    const padX = 2;
    const usableW = w - padX * 2;
    const maxAmpH = (h / 2 - 22) * gain;

    ctx.beginPath();
    for (let i = 0; i < drawCount; i++) {
      const px = x + padX + (i / (drawCount - 1)) * usableW;
      const sample = Math.max(-1.15, Math.min(1.15, samples[triggerOffset + i]));
      const py = midY - sample * maxAmpH;
      if (i === 0) {
        ctx.moveTo(px, py);
      } else {
        ctx.lineTo(px, py);
      }
    }

    ctx.strokeStyle = accentLine || peakDb > -1.0 ? theme.accent : theme.foreground;
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.stroke();

    ctx.restore();
  }

  private drawStereoPeakMeterBox(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    telemetry: TelemetryFrame,
    theme: ThemeColors
  ) {
    ctx.save();

    ctx.fillStyle = theme.surface;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, h);

    const padX = 16;
    const labelW = 54;
    const readoutW = 92;
    const barX = x + padX + labelW;
    const barW = Math.max(80, w - padX * 2 - labelW - readoutW);

    const drawChannelBar = (
      rowY: number,
      barH: number,
      label: string,
      db: number,
      peakHoldDb: number
    ) => {
      ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.fillStyle = theme.foreground;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x + padX, rowY + barH / 2);

      const segments = 36;
      const gap = 3;
      const segW = (barW - gap * (segments - 1)) / segments;
      const normLevel = Math.max(0, Math.min(1, (db + 60) / 60));
      const normHold = Math.max(0, Math.min(1, (peakHoldDb + 60) / 60));
      const activeSegs = Math.round(normLevel * segments);
      const holdSeg = Math.min(segments - 1, Math.floor(normHold * segments));

      for (let s = 0; s < segments; s++) {
        const sx = barX + s * (segW + gap);
        const isHot = s >= segments - 4;
        const isLit = s < activeSegs || (s === holdSeg && peakHoldDb > -58);

        if (isLit) {
          ctx.fillStyle = isHot ? theme.accent : theme.foreground;
          ctx.globalAlpha = s === holdSeg && s >= activeSegs ? 0.95 : 1.0;
        } else {
          ctx.fillStyle = theme.border;
          ctx.globalAlpha = 0.45;
        }
        ctx.fillRect(sx, rowY, Math.max(2, segW), barH);
      }
      ctx.globalAlpha = 1.0;

      ctx.textAlign = 'right';
      ctx.font = '600 13px "JetBrains Mono", monospace';
      const dbStr = db <= -59 ? '-INF dB' : `${db.toFixed(1)} dB`;
      ctx.fillStyle = db > -3 ? theme.accent : theme.muted;
      ctx.fillText(dbStr, x + w - padX, rowY + barH / 2);
    };

    const barH = Math.max(12, Math.floor((h - 34) / 2));
    drawChannelBar(y + 11, barH, 'CH.L', telemetry.leftPeakDb, this.leftPeakHold);
    drawChannelBar(y + h - 11 - barH, barH, 'CH.R', telemetry.rightPeakDb, this.rightPeakHold);

    ctx.restore();
  }

  private drawModeChannels(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    config: VisualizerConfig,
    telemetry: TelemetryFrame,
    stemsMeta: Record<StemId, StemMetadata>,
    theme: ThemeColors,
    coverImage: HTMLImageElement | null
  ) {
    ctx.save();

    const pad = 28;
    const innerX = x + pad;
    const innerW = w - pad * 2;

    const bannerH = 92;
    const bannerY = y + pad;

    ctx.fillStyle = theme.surface;
    ctx.fillRect(innerX, bannerY, innerW, bannerH);
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(innerX, bannerY, innerW, bannerH);

    const thumbSize = bannerH - 16;
    this.drawReactiveCoverArt(
      ctx,
      innerX + 8,
      bannerY + 8,
      thumbSize,
      config,
      telemetry,
      theme,
      coverImage
    );

    const textX = innerX + thumbSize + 24;
    ctx.font = '800 28px "Inter", sans-serif';
    ctx.fillStyle = theme.foreground;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText((config.trackTitle || 'UNTITLED BEAT').toUpperCase(), textX, bannerY + 16);

    ctx.font = '600 13px "JetBrains Mono", monospace';
    ctx.fillStyle = theme.muted;
    const sourceBadge =
      config.audioSourceMode === 'stems'
        ? 'DISCRETE 4-STEM TELEMETRY'
        : '4-BAND ISOLATION TELEMETRY (MASTER)';
    ctx.fillText(`${sourceBadge}   //   PEAK: ${telemetry.masterPeakDb.toFixed(1)} dBFS`, textX, bannerY + 56);

    const lanesTop = bannerY + bannerH + 20;
    const lanesTotalH = y + h - pad - lanesTop;
    const laneGap = 16;
    const laneH = Math.floor((lanesTotalH - laneGap * 3) / 4);

    const isWide = innerW >= 900;
    const infoColW = isWide ? 280 : 220;

    STEM_ORDER.forEach((stemId, idx) => {
      const laneY = lanesTop + idx * (laneH + laneGap);
      const stemData = telemetry.stems[stemId];
      const meta = stemsMeta[stemId];
      const holdDb = this.stemPeakHolds[stemId];

      ctx.fillStyle = theme.surface;
      ctx.fillRect(innerX, laneY, innerW, laneH);
      ctx.strokeStyle = theme.border;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(innerX, laneY, innerW, laneH);

      ctx.beginPath();
      ctx.moveTo(innerX + infoColW, laneY);
      ctx.lineTo(innerX + infoColW, laneY + laneH);
      ctx.stroke();

      const ledActive = stemData.active && stemData.peakDb > -52;
      ctx.fillStyle = !stemData.active
        ? theme.border
        : ledActive
          ? theme.accent
          : theme.foreground;
      ctx.beginPath();
      ctx.arc(innerX + 20, laneY + 26, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '700 19px "JetBrains Mono", monospace';
      ctx.fillStyle = stemData.active ? theme.foreground : theme.muted;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(meta.label, innerX + 34, laneY + 26);

      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      if (config.audioSourceMode === 'stems' && (meta.muted || meta.solo)) {
        ctx.fillStyle = theme.accent;
        ctx.fillText(meta.muted ? 'MUTED' : 'SOLO', innerX + infoColW - 16, laneY + 26);
      } else {
        const dbStr = stemData.peakDb <= -59 ? '-INF dB' : `${stemData.peakDb.toFixed(1)} dB`;
        ctx.fillStyle = stemData.peakDb > -3 ? theme.accent : theme.muted;
        ctx.fillText(dbStr, innerX + infoColW - 16, laneY + 26);
      }

      const meterX = innerX + 16;
      const meterW = infoColW - 32;
      const meterH = Math.min(20, Math.max(10, Math.floor(laneH * 0.14)));
      const meterY = laneY + laneH - meterH - 18;

      ctx.fillStyle = theme.border;
      ctx.globalAlpha = 0.45;
      ctx.fillRect(meterX, meterY, meterW, meterH);
      ctx.globalAlpha = 1.0;

      const rmsNorm = Math.min(1, Math.sqrt(stemData.rms) * 1.65);
      ctx.fillStyle = rmsNorm > 0.78 ? theme.accent : theme.foreground;
      ctx.fillRect(meterX, meterY, meterW * rmsNorm, meterH);

      const holdNorm = Math.max(0, Math.min(1, (holdDb + 60) / 60));
      if (holdDb > -58) {
        ctx.fillStyle = theme.accent;
        ctx.fillRect(meterX + meterW * holdNorm - 2, meterY - 2, 3, meterH + 4);
      }

      if (laneH >= 115) {
        ctx.font = '500 11px "JetBrains Mono", monospace';
        ctx.fillStyle = theme.muted;
        ctx.textAlign = 'left';
        ctx.fillText(`RMS // ${(stemData.rms * 100).toFixed(1)}%`, meterX, meterY - 12);
      }

      const waveX = innerX + infoColW;
      const waveW = innerW - infoColW;
      const midY = laneY + laneH / 2;

      ctx.strokeStyle = theme.border;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 5]);
      ctx.beginPath();
      ctx.moveTo(waveX, midY);
      ctx.lineTo(waveX + waveW, midY);
      ctx.stroke();
      ctx.setLineDash([]);

      const td = stemData.timeDomain;
      let trig = 0;
      for (let i = 1; i < 384; i++) {
        if (td[i - 1] < 0 && td[i] >= 0) {
          trig = i;
          break;
        }
      }

      const count = Math.min(768, td.length - trig);
      const maxAmp = (laneH / 2 - 14) * config.waveformGain;

      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const px = waveX + 8 + (i / (count - 1)) * (waveW - 16);
        const s = Math.max(-1.1, Math.min(1.1, td[trig + i]));
        const py = midY - s * maxAmp;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }

      ctx.strokeStyle = idx === 0 && stemData.peakDb > -4 ? theme.accent : theme.foreground;
      ctx.lineWidth = 2.0;
      ctx.lineJoin = 'round';
      ctx.stroke();
    });

    ctx.restore();
  }

  private drawModeDual(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    config: VisualizerConfig,
    telemetry: TelemetryFrame,
    theme: ThemeColors,
    coverImage: HTMLImageElement | null
  ) {
    ctx.save();

    const pad = 28;
    const innerX = x + pad;
    const innerW = w - pad * 2;

    const bannerH = 76;
    const bannerY = y + pad;
    ctx.fillStyle = theme.surface;
    ctx.fillRect(innerX, bannerY, innerW, bannerH);
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(innerX, bannerY, innerW, bannerH);

    const thumbSize = bannerH - 14;
    this.drawReactiveCoverArt(ctx, innerX + 7, bannerY + 7, thumbSize, config, telemetry, theme, coverImage);

    ctx.font = '800 24px "Inter", sans-serif';
    ctx.fillStyle = theme.foreground;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText((config.trackTitle || 'UNTITLED BEAT').toUpperCase(), innerX + thumbSize + 20, bannerY + bannerH / 2);

    ctx.font = '600 13px "JetBrains Mono", monospace';
    ctx.fillStyle = theme.accent;
    ctx.textAlign = 'right';
    ctx.fillText(
      `CORR: ${this.smoothedCorr >= 0 ? '+' : ''}${this.smoothedCorr.toFixed(2)}  //  PEAK: ${telemetry.masterPeakDb.toFixed(1)} dB`,
      innerX + innerW - 18,
      bannerY + bannerH / 2
    );

    const bodyTop = bannerY + bannerH + 20;
    const bodyH = y + h - pad - bodyTop;
    const gap = 20;
    const topH = Math.floor((bodyH - gap) * 0.46);
    const botH = bodyH - gap - topH;

    this.drawSpectrumAnalyzer(ctx, innerX, bodyTop, innerW, topH, telemetry, theme);
    this.drawLissajousGoniometer(
      ctx,
      innerX,
      bodyTop + topH + gap,
      innerW,
      botH,
      config,
      telemetry,
      theme
    );

    ctx.restore();
  }

  private drawSpectrumAnalyzer(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    telemetry: TelemetryFrame,
    theme: ThemeColors
  ) {
    ctx.save();

    ctx.fillStyle = theme.surface;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, h);

    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillStyle = theme.muted;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('01 // FFT FREQUENCY SPECTRUM ANALYZER (20Hz – 20kHz LOG)', x + 16, y + 12);

    ctx.textAlign = 'right';
    ctx.fillText('FFT: 2048  ·  SMOOTH: 0.80', x + w - 16, y + 12);

    const plotX = x + 20;
    const plotY = y + 38;
    const plotW = w - 40;
    const plotH = h - 66;

    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 6]);
    for (let i = 1; i <= 3; i++) {
      const gy = plotY + (plotH / 4) * i;
      ctx.beginPath();
      ctx.moveTo(plotX, gy);
      ctx.lineTo(plotX + plotW, gy);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    const numBands = 64;
    const gap = 4;
    const barW = Math.max(3, (plotW - gap * (numBands - 1)) / numBands);
    const freqData = telemetry.masterFrequency;
    const binCount = freqData.length;

    for (let b = 0; b < numBands; b++) {
      const lowRatio = Math.pow(b / numBands, 2.25);
      const highRatio = Math.pow((b + 1) / numBands, 2.25);
      const startBin = Math.max(1, Math.floor(lowRatio * (binCount * 0.72)));
      const endBin = Math.max(startBin + 1, Math.floor(highRatio * (binCount * 0.72)));

      let sum = 0;
      for (let k = startBin; k < endBin && k < binCount; k++) {
        sum += freqData[k];
      }
      const avg = sum / Math.max(1, endBin - startBin);
      const norm = Math.min(1, avg / 255);

      if (norm >= this.spectrumPeakHolds[b]) {
        this.spectrumPeakHolds[b] = norm;
      } else {
        this.spectrumPeakHolds[b] = Math.max(0, this.spectrumPeakHolds[b] - 0.012);
      }

      const bx = plotX + b * (barW + gap);
      const barH = norm * plotH;
      const by = plotY + plotH - barH;

      ctx.fillStyle = norm > 0.76 ? theme.accent : theme.foreground;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(bx, by, barW, barH);

      const holdH = this.spectrumPeakHolds[b] * plotH;
      if (holdH > 2) {
        ctx.fillStyle = theme.accent;
        ctx.globalAlpha = 1.0;
        ctx.fillRect(bx, plotY + plotH - holdH - 2, barW, 2.5);
      }
    }
    ctx.globalAlpha = 1.0;

    const freqLabels = ['32Hz', '64Hz', '125Hz', '250Hz', '500Hz', '1kHz', '2kHz', '4kHz', '8kHz', '16kHz'];
    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.fillStyle = theme.muted;
    ctx.textBaseline = 'bottom';
    freqLabels.forEach((lbl, i) => {
      const lx = plotX + (i / (freqLabels.length - 1)) * plotW;
      ctx.textAlign = i === 0 ? 'left' : i === freqLabels.length - 1 ? 'right' : 'center';
      ctx.fillText(lbl, lx, y + h - 8);
    });

    ctx.restore();
  }

  private drawLissajousGoniometer(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    config: VisualizerConfig,
    telemetry: TelemetryFrame,
    theme: ThemeColors
  ) {
    ctx.save();

    ctx.fillStyle = theme.surface;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, h);

    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillStyle = theme.muted;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('02 // STEREO LISSAJOUS GONIOMETER (X-Y PHASE VECTORSCOPE)', x + 16, y + 12);

    ctx.textAlign = 'right';
    ctx.fillText('M/S MATRIX  ·  L-R / L+R', x + w - 16, y + 12);

    const scopePadTop = 36;
    const scopePadBot = 46;
    const availH = h - scopePadTop - scopePadBot;
    const radius = Math.max(60, Math.min(w * 0.36, availH * 0.46));
    const cx = x + w / 2;
    const cy = y + scopePadTop + availH / 2;

    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.arc(cx, cy, radius * 0.5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.setLineDash([3, 5]);
    ctx.beginPath();
    ctx.moveTo(cx, cy - radius);
    ctx.lineTo(cx, cy + radius);
    ctx.moveTo(cx - radius, cy);
    ctx.lineTo(cx + radius, cy);
    const diag = radius * Math.SQRT1_2;
    ctx.moveTo(cx - diag, cy - diag);
    ctx.lineTo(cx + diag, cy + diag);
    ctx.moveTo(cx + diag, cy - diag);
    ctx.lineTo(cx - diag, cy + diag);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillStyle = theme.muted;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('+M (MONO)', cx, cy - radius - 6);
    ctx.textBaseline = 'top';
    ctx.fillText('-M', cx, cy + radius + 6);

    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('+L', cx - diag - 8, cy - diag);
    ctx.fillText('-S', cx - radius - 8, cy);

    ctx.textAlign = 'left';
    ctx.fillText('+R', cx + diag + 8, cy - diag);
    ctx.fillText('+S', cx + radius + 8, cy);

    const L = telemetry.leftTimeDomain;
    const R = telemetry.rightTimeDomain;
    const len = Math.min(L.length, R.length);
    const scale = radius * 0.92 * config.waveformGain;

    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < len; i++) {
      const l = L[i];
      const r = R[i];
      const side = (r - l) * Math.SQRT1_2;
      const mid = (l + r) * Math.SQRT1_2;
      const px = cx + Math.max(-1.1, Math.min(1.1, side)) * scale;
      const py = cy - Math.max(-1.1, Math.min(1.1, mid)) * scale;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = theme.accent;
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = 1.75;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();

    const corrW = Math.min(360, w - 60);
    const corrX = cx - corrW / 2;
    const corrY = y + h - 22;

    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(corrX, corrY);
    ctx.lineTo(corrX + corrW, corrY);
    ctx.moveTo(cx, corrY - 5);
    ctx.lineTo(cx, corrY + 5);
    ctx.stroke();

    const clampedCorr = Math.max(-1, Math.min(1, this.smoothedCorr));
    const dotX = cx + clampedCorr * (corrW / 2);
    ctx.fillStyle = clampedCorr < 0 ? theme.accent : theme.foreground;
    ctx.fillRect(dotX - 5, corrY - 5, 10, 10);

    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.fillStyle = theme.muted;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';
    ctx.fillText('-1 PHASE', corrX - 8, corrY);
    ctx.textAlign = 'left';
    ctx.fillText('+1 MONO', corrX + corrW + 8, corrY);

    ctx.restore();
  }

  private drawPostOverlays(
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    config: VisualizerConfig
  ) {
    ctx.save();

    if (config.filmGrain) {
      const pattern = ctx.createPattern(this.grainCanvas, 'repeat');
      if (pattern) {
        const ox = (this.frameCount * 37) % 180;
        const oy = (this.frameCount * 53) % 180;
        ctx.save();
        ctx.translate(ox, oy);
        ctx.fillStyle = pattern;
        ctx.globalAlpha = 0.35;
        ctx.fillRect(-ox, -oy, W + 180, H + 180);
        ctx.restore();
      }
    }

    if (config.crtOverlay) {
      ctx.fillStyle = config.themePreset === 'paper' ? 'rgba(0,0,0,0.055)' : 'rgba(0,0,0,0.18)';
      for (let y = 0; y < H; y += 4) {
        ctx.fillRect(0, y, W, 1.5);
      }

      const grad = ctx.createRadialGradient(
        W / 2,
        H / 2,
        Math.min(W, H) * 0.35,
        W / 2,
        H / 2,
        Math.max(W, H) * 0.72
      );
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(0,0,0,0.28)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    }

    ctx.restore();
  }
}
