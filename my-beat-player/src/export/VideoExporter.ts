export interface ExportStatus {
  isRecording: boolean;
  mode: 'idle' | 'full-track' | 'live';
  mimeType: string;
  extension: 'mp4' | 'webm';
}

export function resolveSupportedVideoMime(): { mimeType: string; extension: 'mp4' | 'webm' } {
  const candidates: Array<{ mimeType: string; extension: 'mp4' | 'webm' }> = [
    { mimeType: 'video/mp4;codecs=avc1,mp4a.40.2', extension: 'mp4' },
    { mimeType: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', extension: 'mp4' },
    { mimeType: 'video/mp4;codecs=avc1', extension: 'mp4' },
    { mimeType: 'video/mp4', extension: 'mp4' },
    { mimeType: 'video/webm;codecs=vp9,opus', extension: 'webm' },
    { mimeType: 'video/webm;codecs=vp8,opus', extension: 'webm' },
    { mimeType: 'video/webm', extension: 'webm' },
  ];

  if (typeof MediaRecorder !== 'undefined' && typeof MediaRecorder.isTypeSupported === 'function') {
    for (const candidate of candidates) {
      if (MediaRecorder.isTypeSupported(candidate.mimeType)) {
        return candidate;
      }
    }
  }

  return { mimeType: 'video/webm', extension: 'webm' };
}

export class VideoExporter {
  private recorder: MediaRecorder | null = null;
  private chunks: BlobPart[] = [];
  private activeMime = resolveSupportedVideoMime();

  public getSupportedFormat() {
    return this.activeMime;
  }

  public isRecording(): boolean {
    return this.recorder !== null && this.recorder.state === 'recording';
  }

  public startRecording(
    canvas: HTMLCanvasElement,
    audioStream: MediaStream | null,
    trackTitle: string,
    aspectRatioLabel: string,
    onStopComplete?: (url: string, filename: string) => void
  ): { mimeType: string; extension: 'mp4' | 'webm' } {
    if (this.isRecording()) {
      this.stopRecording();
    }

    this.chunks = [];
    this.activeMime = resolveSupportedVideoMime();

    // Capture 60fps stream from the HTML5 Canvas
    const canvasStream = canvas.captureStream(60);
    const combinedTracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];

    if (audioStream) {
      for (const audioTrack of audioStream.getAudioTracks()) {
        combinedTracks.push(audioTrack);
      }
    }

    const combinedStream = new MediaStream(combinedTracks);

    const options: MediaRecorderOptions = {
      mimeType: this.activeMime.mimeType,
      videoBitsPerSecond: 16_000_000, // 16 Mbps
      audioBitsPerSecond: 320_000, // 320 kbps
    };

    const recorder = new MediaRecorder(combinedStream, options);
    this.recorder = recorder;

    recorder.ondataavailable = (e: BlobEvent) => {
      if (e.data && e.data.size > 0) {
        this.chunks.push(e.data);
      }
    };

    recorder.onstop = () => {
      const blob = new Blob(this.chunks, { type: this.activeMime.mimeType });
      const url = URL.createObjectURL(blob);
      const safeTitle = (trackTitle || 'beat-visualizer')
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, '-')
        .replace(/^-+|-+$/g, '');
      const safeRatio = aspectRatioLabel.replace(':', 'x');
      // Always prefer .mp4 extension when MP4 container is used, or .mp4/.webm based on codec
      const filename = `${safeTitle || 'tp01-export'}-${safeRatio}-60fps.${this.activeMime.extension}`;

      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        document.body.removeChild(a);
      }, 500);

      this.recorder = null;
      this.chunks = [];
      onStopComplete?.(url, filename);
    };

    recorder.start(100);
    return this.activeMime;
  }

  public stopRecording() {
    if (this.recorder && this.recorder.state !== 'inactive') {
      try {
        this.recorder.stop();
      } catch {
        // Ignore
      }
    }
  }
}
