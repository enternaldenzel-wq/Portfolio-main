import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  Disc,
  Film,
  FolderUp,
  Grid,
  Image as ImageIcon,
  LayoutGrid,
  Pause,
  Play,
  Radio,
  Repeat,
  RotateCcw,
  Sliders,
  Sparkles,
  Square,
  Tv,
  Upload,
  Volume2,
} from 'lucide-react';
import { AudioEngine, DEFAULT_STEMS_META, STEM_ORDER } from './audio/AudioEngine';
import { CanvasRenderer } from './canvas/CanvasRenderer';
import { VideoExporter, resolveSupportedVideoMime } from './export/VideoExporter';
import {
  ASPECT_RATIOS,
  VISUAL_MODE_LIBRARY,
  type AspectRatioKey,
  type AudioSourceMode,
  type StemId,
  type StemMetadata,
  type ThemePreset,
  type VisualMode,
  type VisualizerConfig,
} from './types';

const INITIAL_CONFIG: VisualizerConfig = {
  aspectRatio: '9:16',
  visualMode: 'vortex',
  audioSourceMode: 'stems',
  trackTitle: 'RED LINE',
  producerTag: 'AKIRA.CENTER // TP-01',
  bpm: '128',
  musicalKey: 'F MIN',
  serialCode: 'TP-01 // SN-4092',
  editorialSubtext: 'built for those who never blend in',
  themePreset: 'obsidian',
  customBg: '#0E1015',
  customFg: '#F4F4F6',
  customAccent: '#FF5500',
  crtOverlay: true,
  filmGrain: true,
  showGrid: true,
  bassReactivity: 0.8,
  waveformGain: 1.3,
};

export function App() {
  // UI-only state for controls (never mutated by the 60fps rAF loop)
  const [config, setConfig] = useState<VisualizerConfig>(INITIAL_CONFIG);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loopEnabled, setLoopEnabled] = useState(true);
  const [masterFileName, setMasterFileName] = useState<string | null>(null);
  const [stemsMeta, setStemsMeta] = useState<Record<StemId, StemMetadata>>(DEFAULT_STEMS_META);
  const [coverArtUrl, setCoverArtUrl] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [exportType, setExportType] = useState<'idle' | 'full-track' | 'live'>('idle');
  const [lastExportFile, setLastExportFile] = useState<string | null>(null);
  const [isDraggingAudio, setIsDraggingAudio] = useState(false);
  const [isDraggingArt, setIsDraggingArt] = useState(false);

  // Mutable refs read directly by the 60fps requestAnimationFrame loop (Rule #2)
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const configRef = useRef<VisualizerConfig>(INITIAL_CONFIG);
  const stemsMetaRef = useRef<Record<StemId, StemMetadata>>(DEFAULT_STEMS_META);
  const coverImageRef = useRef<HTMLImageElement | null>(null);

  // Core imperative engines
  const audioEngineRef = useRef<AudioEngine | null>(null);
  const rendererRef = useRef<CanvasRenderer | null>(null);
  const exporterRef = useRef<VideoExporter | null>(null);
  const prevLoopBeforeExportRef = useRef<boolean>(true);

  // Direct DOM refs for 60fps transport HUD updates without React re-renders
  const timecodeCurrentDomRef = useRef<HTMLSpanElement | null>(null);
  const timecodeTotalDomRef = useRef<HTMLSpanElement | null>(null);
  const progressFillDomRef = useRef<HTMLDivElement | null>(null);
  const progressThumbDomRef = useRef<HTMLDivElement | null>(null);
  const peakReadoutDomRef = useRef<HTMLSpanElement | null>(null);
  const exportPctDomRef = useRef<HTMLSpanElement | null>(null);

  const supportedFormat = resolveSupportedVideoMime();

  const updateConfig = <K extends keyof VisualizerConfig>(key: K, value: VisualizerConfig[K]) => {
    setConfig((prev) => {
      const next = { ...prev, [key]: value };
      configRef.current = next;
      return next;
    });
  };

  const selectVisualPreset = (mode: VisualMode) => {
    const preset = VISUAL_MODE_LIBRARY.find((p) => p.id === mode);
    setConfig((prev) => {
      const next: VisualizerConfig = {
        ...prev,
        visualMode: mode,
        themePreset: preset?.recommendedTheme ?? prev.themePreset,
      };
      configRef.current = next;
      return next;
    });
  };

  useEffect(() => {
    const renderer = new CanvasRenderer();
    rendererRef.current = renderer;

    const exporter = new VideoExporter();
    exporterRef.current = exporter;

    const syncEngineState = () => {
      if (!audioEngineRef.current) return;
      const eng = audioEngineRef.current;
      setIsPlaying(eng.getIsPlaying());
      setMasterFileName(eng.getMasterFileName());
      const nextStems = structuredClone(eng.getStemsMetadata());
      stemsMetaRef.current = nextStems;
      setStemsMeta(nextStems);
    };

    const engine = new AudioEngine(syncEngineState);
    engine.setLoop(true);
    audioEngineRef.current = engine;

    engine.generateDemoProject().then(() => {
      engine.setMode('stems');
      syncEngineState();
    });

    let rafId = 0;

    const renderLoop = () => {
      const canvas = canvasRef.current;
      const eng = audioEngineRef.current;
      const rend = rendererRef.current;

      if (canvas && eng && rend) {
        const ctx = canvas.getContext('2d', { alpha: false });
        if (ctx) {
          const telemetry = eng.getTelemetryFrame();
          rend.renderFrame(
            ctx,
            configRef.current,
            telemetry,
            stemsMetaRef.current,
            coverImageRef.current
          );

          if (timecodeCurrentDomRef.current) {
            timecodeCurrentDomRef.current.textContent = rend.formatTimecode(telemetry.currentTime);
          }
          if (timecodeTotalDomRef.current) {
            timecodeTotalDomRef.current.textContent = rend.formatTimecode(telemetry.duration);
          }
          const pct =
            telemetry.duration > 0
              ? Math.min(100, Math.max(0, (telemetry.currentTime / telemetry.duration) * 100))
              : 0;
          if (progressFillDomRef.current) {
            progressFillDomRef.current.style.width = `${pct}%`;
          }
          if (progressThumbDomRef.current) {
            progressThumbDomRef.current.style.left = `${pct}%`;
          }
          if (peakReadoutDomRef.current) {
            const db = telemetry.masterPeakDb;
            peakReadoutDomRef.current.textContent =
              db <= -59 ? '-INF dB' : `${db >= 0 ? '+' : ''}${db.toFixed(1)} dB`;
          }
          if (exportPctDomRef.current) {
            exportPctDomRef.current.textContent = `${pct.toFixed(0)}%`;
          }
        }
      }

      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);

    return () => {
      cancelAnimationFrame(rafId);
      engine.pause();
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        audioEngineRef.current?.togglePlay();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleAudioSourceModeChange = (mode: AudioSourceMode) => {
    audioEngineRef.current?.setMode(mode);
    updateConfig('audioSourceMode', mode);
  };

  const handleMasterUpload = async (file: File) => {
    if (!audioEngineRef.current) return;
    await audioEngineRef.current.loadMasterFile(file);
    updateConfig('audioSourceMode', 'master');
    const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
    if (baseName) {
      updateConfig('trackTitle', baseName.toUpperCase());
    }
  };

  const handleStemUpload = async (stemId: StemId, file: File) => {
    if (!audioEngineRef.current) return;
    await audioEngineRef.current.loadStemFile(stemId, file);
    updateConfig('audioSourceMode', 'stems');
  };

  const handleBatchAudioDrop = async (files: FileList) => {
    if (!files.length || !audioEngineRef.current) return;
    if (configRef.current.audioSourceMode === 'master' && files.length === 1) {
      await handleMasterUpload(files[0]);
      return;
    }

    const fileArr = Array.from(files);
    const assigned = new Set<StemId>();

    for (const file of fileArr) {
      const lower = file.name.toLowerCase();
      let target: StemId | null = null;
      if (lower.includes('drum') || lower.includes('kick') || lower.includes('perc')) {
        target = 'drums';
      } else if (lower.includes('bass') || lower.includes('sub') || lower.includes('808')) {
        target = 'bass';
      } else if (
        lower.includes('melod') ||
        lower.includes('synth') ||
        lower.includes('keys') ||
        lower.includes('arp') ||
        lower.includes('chord')
      ) {
        target = 'melodic';
      } else if (lower.includes('voc') || lower.includes('vox') || lower.includes('lead') || lower.includes('acapel')) {
        target = 'vocals';
      }

      if (!target || assigned.has(target)) {
        target = STEM_ORDER.find((id) => !assigned.has(id)) ?? 'drums';
      }
      assigned.add(target);
      await handleStemUpload(target, file);
    }
  };

  const handleCoverArtUpload = (file: File) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      coverImageRef.current = img;
      setCoverArtUrl(url);
    };
    img.src = url;
  };

  const clearCoverArt = () => {
    coverImageRef.current = null;
    setCoverArtUrl(null);
  };

  const handleExportFullTrack = () => {
    const eng = audioEngineRef.current;
    const exp = exporterRef.current;
    const canvas = canvasRef.current;
    if (!eng || !exp || !canvas || !eng.hasPlayableAudio()) return;

    if (isExporting) {
      eng.setOnTrackEnded(undefined);
      exp.stopRecording();
      eng.setLoop(prevLoopBeforeExportRef.current);
      setLoopEnabled(prevLoopBeforeExportRef.current);
      setIsExporting(false);
      setExportType('idle');
      return;
    }

    prevLoopBeforeExportRef.current = eng.getLoop();
    eng.setLoop(false);
    setLoopEnabled(false);

    eng.pause();
    eng.seek(0);

    const audioStream = eng.getAudioStream();
    setIsExporting(true);
    setExportType('full-track');
    setLastExportFile(null);

    exp.startRecording(
      canvas,
      audioStream,
      configRef.current.trackTitle,
      configRef.current.aspectRatio,
      (_url, filename) => {
        setIsExporting(false);
        setExportType('idle');
        setLastExportFile(filename);
      }
    );

    eng.setOnTrackEnded(() => {
      eng.setOnTrackEnded(undefined);
      exp.stopRecording();
      eng.setLoop(prevLoopBeforeExportRef.current);
      setLoopEnabled(prevLoopBeforeExportRef.current);
    });

    eng.play();
  };

  const handleToggleLiveRecord = () => {
    const eng = audioEngineRef.current;
    const exp = exporterRef.current;
    const canvas = canvasRef.current;
    if (!eng || !exp || !canvas) return;

    if (isExporting) {
      eng.setOnTrackEnded(undefined);
      exp.stopRecording();
      setIsExporting(false);
      setExportType('idle');
      return;
    }

    const audioStream = eng.getAudioStream();
    setIsExporting(true);
    setExportType('live');
    setLastExportFile(null);

    exp.startRecording(
      canvas,
      audioStream,
      configRef.current.trackTitle,
      configRef.current.aspectRatio,
      (_url, filename) => {
        setIsExporting(false);
        setExportType('idle');
        setLastExportFile(filename);
      }
    );

    if (!eng.getIsPlaying()) {
      eng.play();
    }
  };

  const handleScrubBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const eng = audioEngineRef.current;
    if (!eng) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const targetTime = ratio * eng.getDuration();
    eng.seek(targetTime);
  };

  const currentSpec = ASPECT_RATIOS[config.aspectRatio];

  return (
    <div className="h-screen w-screen flex flex-col bg-[#0B0B0C] text-[#F2F2F4] overflow-hidden select-none">
      {/* TOP UTILITY & MODE BAR (48px) */}
      <header className="h-12 shrink-0 border-b border-[#242428] bg-[#121214] px-4 flex items-center justify-between gap-3">
        {/* Left: Hardware Unit Identity */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-2 px-2.5 py-1 bg-[#1A1A1E] border border-[#2C2C32]">
            <span
              className={`w-2 h-2 rounded-full ${
                isExporting
                  ? 'bg-[#FF5500] animate-ping'
                  : isPlaying
                    ? 'bg-[#00E676]'
                    : 'bg-[#8E8E96]'
              }`}
            />
            <span className="font-mono-tabular text-[11px] font-bold tracking-[0.1em] text-[#F2F2F4]">
              TP-01 // VISUAL LAB
            </span>
          </div>

          {/* Aspect Ratio Selector */}
          <div className="flex items-center bg-[#0B0B0C] border border-[#242428] p-0.5">
            {(['9:16', '1:1', '16:9'] as AspectRatioKey[]).map((ratioKey) => {
              const active = config.aspectRatio === ratioKey;
              return (
                <button
                  key={ratioKey}
                  onClick={() => updateConfig('aspectRatio', ratioKey)}
                  className={`px-2.5 py-1 font-mono-tabular text-[11px] font-semibold tracking-wider transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#F2F2F4] text-[#0B0B0C]'
                      : 'text-[#8E8E96] hover:text-[#F2F2F4]'
                  }`}
                  title={`Canvas Resolution: ${ASPECT_RATIOS[ratioKey].sublabel}`}
                >
                  {ratioKey}
                </button>
              );
            })}
          </div>
        </div>

        {/* Center: Quick 7-Mode Visual Library Strip */}
        <div className="flex items-center bg-[#0B0B0C] border border-[#242428] p-0.5 overflow-x-auto max-w-full">
          {VISUAL_MODE_LIBRARY.map((preset) => {
            const active = config.visualMode === preset.id;
            return (
              <button
                key={preset.id}
                onClick={() => selectVisualPreset(preset.id)}
                className={`px-2.5 py-1 font-mono-tabular text-[10px] font-bold tracking-wider whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FF5500] text-[#0B0B0C]'
                    : 'text-[#8E8E96] hover:text-[#F2F2F4]'
                }`}
                title={preset.description}
              >
                {preset.code} {preset.name}
              </button>
            );
          })}
        </div>

        {/* Right: One-Click Local MP4 Export Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleToggleLiveRecord}
            className={`h-8 px-3 border font-mono-tabular text-[11px] font-semibold tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer ${
              isExporting && exportType === 'live'
                ? 'bg-[#FF5500] border-[#FF5500] text-black'
                : 'bg-[#1A1A1E] border-[#2C2C32] text-[#F2F2F4] hover:border-[#8E8E96]'
            }`}
            title="Start/Stop manual live canvas recording"
          >
            <Radio className="w-3.5 h-3.5 text-[#FF5500]" />
            <span className="hidden md:inline">
              {isExporting && exportType === 'live' ? 'STOP REC' : 'REC CLIP'}
            </span>
          </button>

          <button
            onClick={handleExportFullTrack}
            className={`h-8 px-3.5 font-mono-tabular text-[11px] font-bold tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
              isExporting && exportType === 'full-track'
                ? 'bg-[#FF2E00] text-white ring-2 ring-[#FF5500]/50'
                : 'bg-[#FF5500] hover:bg-[#FF691F] text-[#0B0B0C]'
            }`}
            title="Seeks to 0:00, records full track at 60fps (16Mbps video / 320kbps audio), and auto-downloads on end"
          >
            {isExporting && exportType === 'full-track' ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>
                  EXPORTING (<span ref={exportPctDomRef}>0%</span>) · SAVE
                </span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>EXPORT .{supportedFormat.extension.toUpperCase()}</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* MAIN WORKSPACE: CENTER CANVAS VIEWPORT + RIGHT CUSTOMIZATION SIDEBAR */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* CENTER CANVAS STAGE + BOTTOM TRANSPORT BAR */}
        <main className="flex-1 flex flex-col min-w-0 stage-grid-bg relative">
          {(isExporting || lastExportFile) && (
            <div className="absolute top-3 left-4 z-20 flex items-center gap-2 px-3 py-1.5 bg-[#121214]/95 border border-[#2C2C32] backdrop-blur-sm">
              {isExporting ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-[#FF5500] animate-ping" />
                  <span className="font-mono-tabular text-[11px] text-[#F2F2F4]">
                    RECORDING 60FPS STREAM ({currentSpec.sublabel} · 16Mbps / 320kbps)
                  </span>
                </>
              ) : (
                <>
                  <span className="w-2 h-2 rounded-full bg-[#00E676]" />
                  <span className="font-mono-tabular text-[11px] text-[#00E676]">
                    SAVED: {lastExportFile}
                  </span>
                  <button
                    onClick={() => setLastExportFile(null)}
                    className="ml-2 text-[10px] font-mono-tabular text-[#8E8E96] hover:text-white cursor-pointer"
                  >
                    [DISMISS]
                  </button>
                </>
              )}
            </div>
          )}

          {/* SINGLE HTML5 <CANVAS> STAGE */}
          <div className="flex-1 flex items-center justify-center p-6 min-h-0 overflow-hidden">
            <div className="relative flex items-center justify-center max-h-full max-w-full shadow-[0_24px_70px_rgba(0,0,0,0.85)] border border-[#27272C]">
              <canvas
                ref={canvasRef}
                width={currentSpec.width}
                height={currentSpec.height}
                style={{
                  aspectRatio: `${currentSpec.width} / ${currentSpec.height}`,
                }}
                className="max-h-[calc(100vh-148px)] max-w-[calc(100vw-440px)] w-auto h-auto object-contain block bg-[#0D0D0F]"
              />
            </div>
          </div>

          {/* BOTTOM HARDWARE TRANSPORT DECK (56px) */}
          <footer className="h-14 shrink-0 border-t border-[#242428] bg-[#121214] px-4 flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => audioEngineRef.current?.togglePlay()}
                className={`w-9 h-9 flex items-center justify-center border transition-colors cursor-pointer ${
                  isPlaying
                    ? 'bg-[#FF5500] border-[#FF5500] text-[#0B0B0C]'
                    : 'bg-[#1A1A1E] border-[#2C2C32] text-[#F2F2F4] hover:border-[#8E8E96]'
                }`}
                title="Play / Pause (Spacebar)"
              >
                {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
              </button>

              <button
                onClick={() => audioEngineRef.current?.seek(0)}
                className="w-9 h-9 flex items-center justify-center bg-[#1A1A1E] border border-[#2C2C32] text-[#8E8E96] hover:text-[#F2F2F4] hover:border-[#8E8E96] transition-colors cursor-pointer"
                title="Return to 00:00:00"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => {
                  const next = !loopEnabled;
                  setLoopEnabled(next);
                  audioEngineRef.current?.setLoop(next);
                }}
                className={`w-9 h-9 flex items-center justify-center border transition-colors cursor-pointer ${
                  loopEnabled
                    ? 'bg-[#242429] border-[#F2F2F4] text-[#F2F2F4]'
                    : 'bg-[#1A1A1E] border-[#2C2C32] text-[#8E8E96] hover:text-[#F2F2F4]'
                }`}
                title="Toggle Loop Playback"
              >
                <Repeat className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-baseline gap-1.5 font-mono-tabular min-w-[155px]">
              <span
                ref={timecodeCurrentDomRef}
                className="text-sm font-bold tracking-wider text-[#F2F2F4]"
              >
                00:00:00
              </span>
              <span className="text-xs text-[#55555E]">/</span>
              <span ref={timecodeTotalDomRef} className="text-xs text-[#8E8E96]">
                00:15:00
              </span>
            </div>

            <div
              onClick={handleScrubBarClick}
              className="flex-1 h-6 flex items-center cursor-pointer group relative"
              title="Click to seek audio position"
            >
              <div className="w-full h-1.5 bg-[#0B0B0C] border border-[#28282E] relative overflow-hidden">
                <div
                  ref={progressFillDomRef}
                  className="h-full bg-[#FF5500]"
                  style={{ width: '0%' }}
                />
              </div>
              <div
                ref={progressThumbDomRef}
                className="w-2.5 h-4 bg-[#F2F2F4] border border-[#0B0B0C] absolute -translate-x-1/2 pointer-events-none transition-transform group-hover:scale-110"
                style={{ left: '0%' }}
              />
            </div>

            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-[#0B0B0C] border border-[#242428] font-mono-tabular text-[11px]">
              <Volume2 className="w-3.5 h-3.5 text-[#FF5500]" />
              <span className="text-[#8E8E96]">PEAK:</span>
              <span ref={peakReadoutDomRef} className="text-[#F2F2F4] font-semibold w-16 text-right">
                -INF dB
              </span>
            </div>
          </footer>
        </main>

        {/* RIGHT CUSTOMIZATION SIDEBAR (380px) */}
        <aside className="w-[380px] shrink-0 border-l border-[#242428] bg-[#121214] flex flex-col h-full overflow-y-auto">
          {/* SECTION 00: VISUALIZATION LIBRARY (7 PRESETS) */}
          <section className="p-4 border-b border-[#242428]">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-2">
                <LayoutGrid className="w-3.5 h-3.5 text-[#FF5500]" />
                <h2 className="font-mono-tabular text-[11px] font-bold tracking-[0.08em] uppercase text-[#8E8E96]">
                  00 // VISUALIZATION LIBRARY ({VISUAL_MODE_LIBRARY.length})
                </h2>
              </div>
              <span className="font-mono-tabular text-[10px] text-[#FF5500]">60FPS CANVAS</span>
            </div>

            <div className="grid grid-cols-1 gap-1.5">
              {VISUAL_MODE_LIBRARY.map((preset) => {
                const active = config.visualMode === preset.id;
                return (
                  <button
                    key={preset.id}
                    onClick={() => selectVisualPreset(preset.id)}
                    className={`w-full text-left p-2.5 border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#1D1D23] border-[#FF5500] shadow-[inset_2px_0_0_#FF5500]'
                        : 'bg-[#0B0B0C] border-[#242428] hover:border-[#3A3A42]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tabular text-[11px] font-bold text-[#F2F2F4]">
                        {preset.code} // {preset.name}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 font-mono-tabular text-[9px] font-semibold ${
                          active
                            ? 'bg-[#FF5500] text-black'
                            : 'bg-[#18181D] text-[#8E8E96] border border-[#2C2C34]'
                        }`}
                      >
                        {preset.tag}
                      </span>
                    </div>
                    <p className="font-mono-tabular text-[10px] text-[#8E8E96] mt-1 leading-relaxed">
                      {preset.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* SECTION 01: AUDIO ENGINE & STEMS */}
          <section className="p-4 border-b border-[#242428]">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Sliders className="w-3.5 h-3.5 text-[#FF5500]" />
                <h2 className="font-mono-tabular text-[11px] font-bold tracking-[0.08em] uppercase text-[#8E8E96]">
                  01 // AUDIO ENGINE
                </h2>
              </div>
              <button
                onClick={async () => {
                  if (!audioEngineRef.current) return;
                  await audioEngineRef.current.generateDemoProject();
                  audioEngineRef.current.play();
                }}
                className="flex items-center gap-1 px-2 py-0.5 bg-[#1C1C21] hover:bg-[#27272E] border border-[#2E2E36] font-mono-tabular text-[10px] text-[#F2F2F4] cursor-pointer"
                title="Reload built-in 4-stem synth beat"
              >
                <Sparkles className="w-3 h-3 text-[#FF5500]" />
                <span>SYNTH DEMO</span>
              </button>
            </div>

            <div className="grid grid-cols-2 bg-[#0B0B0C] border border-[#242428] p-0.5 mb-3">
              <button
                onClick={() => handleAudioSourceModeChange('master')}
                className={`py-1.5 font-mono-tabular text-[11px] font-semibold tracking-wider transition-colors cursor-pointer ${
                  config.audioSourceMode === 'master'
                    ? 'bg-[#F2F2F4] text-[#0B0B0C]'
                    : 'text-[#8E8E96] hover:text-[#F2F2F4]'
                }`}
              >
                MASTER (STEREO)
              </button>
              <button
                onClick={() => handleAudioSourceModeChange('stems')}
                className={`py-1.5 font-mono-tabular text-[11px] font-semibold tracking-wider transition-colors cursor-pointer ${
                  config.audioSourceMode === 'stems'
                    ? 'bg-[#F2F2F4] text-[#0B0B0C]'
                    : 'text-[#8E8E96] hover:text-[#F2F2F4]'
                }`}
              >
                STEMS (4-CH SYNC)
              </button>
            </div>

            {config.audioSourceMode === 'master' ? (
              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingAudio(true);
                }}
                onDragLeave={() => setIsDraggingAudio(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDraggingAudio(false);
                  if (e.dataTransfer.files?.[0]) {
                    handleMasterUpload(e.dataTransfer.files[0]);
                  }
                }}
                className={`flex flex-col items-center justify-center p-4 border border-dashed transition-colors cursor-pointer ${
                  isDraggingAudio
                    ? 'border-[#FF5500] bg-[#FF5500]/10'
                    : 'border-[#2E2E36] bg-[#0B0B0C] hover:border-[#8E8E96]'
                }`}
              >
                <Upload className="w-4 h-4 text-[#FF5500] mb-1.5" />
                <span className="font-mono-tabular text-[11px] font-semibold text-[#F2F2F4] text-center truncate max-w-full px-2">
                  {masterFileName || 'DROP MASTER WAV / MP3'}
                </span>
                <span className="font-mono-tabular text-[10px] text-[#8E8E96] mt-0.5">
                  CLICK OR DRAG STEREO AUDIO FILE
                </span>
                <input
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleMasterUpload(file);
                  }}
                />
              </label>
            ) : (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingAudio(true);
                }}
                onDragLeave={() => setIsDraggingAudio(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDraggingAudio(false);
                  if (e.dataTransfer.files?.length) {
                    handleBatchAudioDrop(e.dataTransfer.files);
                  }
                }}
                className="space-y-1.5"
              >
                {STEM_ORDER.map((stemId) => {
                  const meta = stemsMeta[stemId];
                  return (
                    <div
                      key={stemId}
                      className="flex items-center justify-between p-2 bg-[#0B0B0C] border border-[#242428] hover:border-[#34343C] transition-colors"
                    >
                      <div className="min-w-0 flex-1 pr-2">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              meta.loaded && !meta.muted ? 'bg-[#00E676]' : 'bg-[#55555E]'
                            }`}
                          />
                          <span className="font-mono-tabular text-[11px] font-bold text-[#F2F2F4]">
                            {meta.label}
                          </span>
                        </div>
                        <p className="font-mono-tabular text-[10px] text-[#8E8E96] truncate mt-0.5">
                          {meta.fileName || 'No stem file loaded'}
                        </p>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => audioEngineRef.current?.toggleStemMute(stemId)}
                          className={`w-6 h-6 font-mono-tabular text-[10px] font-bold border cursor-pointer ${
                            meta.muted
                              ? 'bg-[#FF5500] border-[#FF5500] text-black'
                              : 'bg-[#16161A] border-[#2C2C34] text-[#8E8E96] hover:text-white'
                          }`}
                          title={`Mute ${meta.label}`}
                        >
                          M
                        </button>
                        <button
                          onClick={() => audioEngineRef.current?.toggleStemSolo(stemId)}
                          className={`w-6 h-6 font-mono-tabular text-[10px] font-bold border cursor-pointer ${
                            meta.solo
                              ? 'bg-[#F2F2F4] border-[#F2F2F4] text-black'
                              : 'bg-[#16161A] border-[#2C2C34] text-[#8E8E96] hover:text-white'
                          }`}
                          title={`Solo ${meta.label}`}
                        >
                          S
                        </button>
                        <label
                          className="h-6 px-2 bg-[#1A1A1E] hover:bg-[#26262C] border border-[#2C2C34] font-mono-tabular text-[10px] text-[#F2F2F4] flex items-center gap-1 cursor-pointer"
                          title={`Upload ${meta.label} WAV/MP3`}
                        >
                          <FolderUp className="w-3 h-3 text-[#FF5500]" />
                          <span>LOAD</span>
                          <input
                            type="file"
                            accept="audio/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleStemUpload(stemId, file);
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* SECTION 02: ARTWORK & TRACK METADATA */}
          <section className="p-4 border-b border-[#242428] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-3.5 h-3.5 text-[#FF5500]" />
                <h2 className="font-mono-tabular text-[11px] font-bold tracking-[0.08em] uppercase text-[#8E8E96]">
                  02 // METADATA &amp; ARTWORK
                </h2>
              </div>
              {coverArtUrl && (
                <button
                  onClick={clearCoverArt}
                  className="font-mono-tabular text-[10px] text-[#FF5500] hover:underline cursor-pointer"
                >
                  RESET TO PROCEDURAL ART
                </button>
              )}
            </div>

            <label
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingArt(true);
              }}
              onDragLeave={() => setIsDraggingArt(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDraggingArt(false);
                if (e.dataTransfer.files?.[0]) {
                  handleCoverArtUpload(e.dataTransfer.files[0]);
                }
              }}
              className={`flex items-center gap-3 p-2.5 border border-dashed transition-colors cursor-pointer ${
                isDraggingArt
                  ? 'border-[#FF5500] bg-[#FF5500]/10'
                  : 'border-[#2E2E36] bg-[#0B0B0C] hover:border-[#8E8E96]'
              }`}
            >
              <div className="w-11 h-11 bg-[#16161A] border border-[#2C2C34] flex items-center justify-center overflow-hidden shrink-0">
                {coverArtUrl ? (
                  <img src={coverArtUrl} alt="Cover" className="w-full h-full object-cover" />
                ) : (
                  <Disc className="w-5 h-5 text-[#FF5500]" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-mono-tabular text-[11px] font-semibold text-[#F2F2F4]">
                  {coverArtUrl ? 'CUSTOM PHOTO / ART LOADED' : 'DROP PORTRAIT / COVER ART'}
                </div>
                <div className="font-mono-tabular text-[10px] text-[#8E8E96]">
                  USED IN HARDWARE, CINE, SWISS &amp; ZINE MODES
                </div>
              </div>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleCoverArtUpload(file);
                }}
              />
            </label>

            <div>
              <label className="block font-mono-tabular text-[10px] uppercase tracking-wider text-[#8E8E96] mb-1">
                TRACK TITLE / MASTHEAD
              </label>
              <input
                type="text"
                value={config.trackTitle}
                onChange={(e) => updateConfig('trackTitle', e.target.value)}
                placeholder="ENTER TRACK TITLE..."
                className="w-full h-8 px-2.5 bg-[#0B0B0C] border border-[#28282E] focus:border-[#FF5500] focus:outline-none font-mono-tabular text-xs text-[#F2F2F4]"
              />
            </div>

            <div>
              <label className="block font-mono-tabular text-[10px] uppercase tracking-wider text-[#8E8E96] mb-1">
                PRODUCER WATERMARK TAG
              </label>
              <input
                type="text"
                value={config.producerTag}
                onChange={(e) => updateConfig('producerTag', e.target.value)}
                placeholder="PROD. BY ..."
                className="w-full h-8 px-2.5 bg-[#0B0B0C] border border-[#28282E] focus:border-[#FF5500] focus:outline-none font-mono-tabular text-xs text-[#F2F2F4]"
              />
            </div>

            <div>
              <label className="block font-mono-tabular text-[10px] uppercase tracking-wider text-[#8E8E96] mb-1">
                EDITORIAL MANIFESTO / SUBTITLE
              </label>
              <input
                type="text"
                value={config.editorialSubtext}
                onChange={(e) => updateConfig('editorialSubtext', e.target.value)}
                placeholder="built for those who never blend in"
                className="w-full h-8 px-2.5 bg-[#0B0B0C] border border-[#28282E] focus:border-[#FF5500] focus:outline-none font-mono-tabular text-xs text-[#F2F2F4]"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block font-mono-tabular text-[10px] uppercase tracking-wider text-[#8E8E96] mb-1">
                  BPM
                </label>
                <input
                  type="text"
                  value={config.bpm}
                  onChange={(e) => updateConfig('bpm', e.target.value)}
                  className="w-full h-8 px-2 bg-[#0B0B0C] border border-[#28282E] focus:border-[#FF5500] focus:outline-none font-mono-tabular text-xs text-[#F2F2F4]"
                />
              </div>
              <div>
                <label className="block font-mono-tabular text-[10px] uppercase tracking-wider text-[#8E8E96] mb-1">
                  KEY
                </label>
                <input
                  type="text"
                  value={config.musicalKey}
                  onChange={(e) => updateConfig('musicalKey', e.target.value)}
                  className="w-full h-8 px-2 bg-[#0B0B0C] border border-[#28282E] focus:border-[#FF5500] focus:outline-none font-mono-tabular text-xs text-[#F2F2F4]"
                />
              </div>
              <div>
                <label className="block font-mono-tabular text-[10px] uppercase tracking-wider text-[#8E8E96] mb-1">
                  UNIT ID
                </label>
                <input
                  type="text"
                  value={config.serialCode}
                  onChange={(e) => updateConfig('serialCode', e.target.value)}
                  className="w-full h-8 px-2 bg-[#0B0B0C] border border-[#28282E] focus:border-[#FF5500] focus:outline-none font-mono-tabular text-xs text-[#F2F2F4]"
                />
              </div>
            </div>
          </section>

          {/* SECTION 03: THEME & ANALOG OPTICS */}
          <section className="p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Tv className="w-3.5 h-3.5 text-[#FF5500]" />
              <h2 className="font-mono-tabular text-[11px] font-bold tracking-[0.08em] uppercase text-[#8E8E96]">
                03 // THEME &amp; OPTICS
              </h2>
            </div>

            {/* Theme Preset Switcher: Obsidian | Crimson | Warm Paper | Custom */}
            <div className="grid grid-cols-4 bg-[#0B0B0C] border border-[#242428] p-0.5">
              {(
                [
                  { id: 'obsidian', label: 'OBSIDIAN' },
                  { id: 'crimson', label: 'CRIMSON' },
                  { id: 'paper', label: 'PAPER' },
                  { id: 'custom', label: 'CUSTOM' },
                ] as Array<{ id: ThemePreset; label: string }>
              ).map((t) => {
                const active = config.themePreset === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => updateConfig('themePreset', t.id)}
                    className={`py-1.5 font-mono-tabular text-[10px] font-bold tracking-wider transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#F2F2F4] text-[#0B0B0C]'
                        : 'text-[#8E8E96] hover:text-[#F2F2F4]'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            {config.themePreset === 'custom' && (
              <div className="grid grid-cols-3 gap-2 p-2.5 bg-[#0B0B0C] border border-[#242428]">
                <div>
                  <label className="block font-mono-tabular text-[9px] text-[#8E8E96] mb-1">
                    BG HEX
                  </label>
                  <div className="flex items-center gap-1">
                    <input
                      type="color"
                      value={config.customBg}
                      onChange={(e) => updateConfig('customBg', e.target.value)}
                      className="w-6 h-6 bg-transparent border-0 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={config.customBg}
                      onChange={(e) => updateConfig('customBg', e.target.value)}
                      className="w-full bg-[#141418] border border-[#2C2C34] px-1 py-0.5 font-mono-tabular text-[10px]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-mono-tabular text-[9px] text-[#8E8E96] mb-1">
                    INK HEX
                  </label>
                  <div className="flex items-center gap-1">
                    <input
                      type="color"
                      value={config.customFg}
                      onChange={(e) => updateConfig('customFg', e.target.value)}
                      className="w-6 h-6 bg-transparent border-0 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={config.customFg}
                      onChange={(e) => updateConfig('customFg', e.target.value)}
                      className="w-full bg-[#141418] border border-[#2C2C34] px-1 py-0.5 font-mono-tabular text-[10px]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-mono-tabular text-[9px] text-[#8E8E96] mb-1">
                    ACCENT
                  </label>
                  <div className="flex items-center gap-1">
                    <input
                      type="color"
                      value={config.customAccent}
                      onChange={(e) => updateConfig('customAccent', e.target.value)}
                      className="w-6 h-6 bg-transparent border-0 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={config.customAccent}
                      onChange={(e) => updateConfig('customAccent', e.target.value)}
                      className="w-full bg-[#141418] border border-[#2C2C34] px-1 py-0.5 font-mono-tabular text-[10px]"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-3 gap-1.5">
              <button
                onClick={() => updateConfig('crtOverlay', !config.crtOverlay)}
                className={`py-2 px-2 border font-mono-tabular text-[10px] font-semibold flex flex-col items-center gap-1 transition-colors cursor-pointer ${
                  config.crtOverlay
                    ? 'bg-[#1D1D22] border-[#FF5500] text-[#F2F2F4]'
                    : 'bg-[#0B0B0C] border-[#242428] text-[#8E8E96]'
                }`}
              >
                <Tv className="w-3.5 h-3.5" />
                <span>CRT SCAN</span>
              </button>

              <button
                onClick={() => updateConfig('filmGrain', !config.filmGrain)}
                className={`py-2 px-2 border font-mono-tabular text-[10px] font-semibold flex flex-col items-center gap-1 transition-colors cursor-pointer ${
                  config.filmGrain
                    ? 'bg-[#1D1D22] border-[#FF5500] text-[#F2F2F4]'
                    : 'bg-[#0B0B0C] border-[#242428] text-[#8E8E96]'
                }`}
              >
                <Film className="w-3.5 h-3.5" />
                <span>FILM GRAIN</span>
              </button>

              <button
                onClick={() => updateConfig('showGrid', !config.showGrid)}
                className={`py-2 px-2 border font-mono-tabular text-[10px] font-semibold flex flex-col items-center gap-1 transition-colors cursor-pointer ${
                  config.showGrid
                    ? 'bg-[#1D1D22] border-[#FF5500] text-[#F2F2F4]'
                    : 'bg-[#0B0B0C] border-[#242428] text-[#8E8E96]'
                }`}
              >
                <Grid className="w-3.5 h-3.5" />
                <span>TECH GRID</span>
              </button>
            </div>

            <div className="space-y-2.5 pt-1">
              <div>
                <div className="flex justify-between font-mono-tabular text-[10px] mb-1">
                  <span className="text-[#8E8E96]">BASS RMS REACTIVITY</span>
                  <span className="text-[#F2F2F4]">{Math.round(config.bassReactivity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={config.bassReactivity}
                  onChange={(e) => updateConfig('bassReactivity', parseFloat(e.target.value))}
                  className="w-full accent-[#FF5500] cursor-pointer h-1.5 bg-[#0B0B0C]"
                />
              </div>

              <div>
                <div className="flex justify-between font-mono-tabular text-[10px] mb-1">
                  <span className="text-[#8E8E96]">WAVEFORM / TURBULENCE GAIN</span>
                  <span className="text-[#F2F2F4]">{config.waveformGain.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="2.5"
                  step="0.05"
                  value={config.waveformGain}
                  onChange={(e) => updateConfig('waveformGain', parseFloat(e.target.value))}
                  className="w-full accent-[#FF5500] cursor-pointer h-1.5 bg-[#0B0B0C]"
                />
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

export default App;
