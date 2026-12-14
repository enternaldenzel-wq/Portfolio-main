import React, { useEffect, useMemo, useRef, useState } from "react";
import { PROJECTS, ProjectItem, TICKER_TEXT } from "@/data/projects";
import { ProjectTileVisual } from "@/components/ProjectTileVisual";
import { WireframeGlobe } from "@/components/ArchitecturalHeader";
import { useIsDesktop } from "@/hooks/use-is-desktop";

interface BentoClusterCanvasProps {
  resetSignal: number;
  paused: boolean;
  onSelectProject: (project: ProjectItem) => void;
  onResetOrigin: () => void;
  onOpenContact: () => void;
  onOpenProjectsIndex: () => void;
}

const BASE_LAT = 51.5798;
const BASE_LNG = -0.3346;

// 4 columns x 3 rows = 12 repeating slots cycling through the 6 portfolio projects
const COLS = 4;
const ROWS = 3;

function wrapValue(val: number, period: number): number {
  const half = period / 2;
  return ((((val + half) % period) + period) % period) - half;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Shared spherical dome projection used by BOTH the 2D canvas latitude/longitude
 * grid lines and the DOM bento clusters so they move and curve in exact lockstep.
 */
function projectToDome(
  u: number,
  v: number,
  stageW: number,
  stageH: number,
  isDesktop: boolean
) {
  const R = isDesktop
    ? Math.max(stageW * 0.64, stageH * 1.05)
    : Math.max(stageW * 1.2, stageH * 0.9);

  const theta = u / R;
  const phi = (v - stageH * 0.08) / R;

  const cosPhi = Math.cos(phi);
  const sinPhi = Math.sin(phi);
  const sinTheta = Math.sin(theta);
  const cosTheta = Math.cos(theta);

  const sx = sinTheta * cosPhi;
  const sy = sinPhi;
  const sz = cosTheta * cosPhi;

  // Steeper forward globe tilt so top horizon arches clearly like Griflan Labs
  const tilt = isDesktop ? 0.56 : 0.34;
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);
  const ty = sy * cosT - sz * sinT;
  const tz = sy * sinT + sz * cosT;

  const camDist = R * 2.15;
  const focal = R * 1.42;
  const denom = Math.max(0.28 * R, camDist - tz * R);
  const scale = focal / denom;

  const screenX = stageW * 0.5 + sx * R * scale;
  const screenY = stageH * (isDesktop ? 0.72 : 0.56) + ty * R * scale;

  return {
    screenX,
    screenY,
    scale,
    tz,
    theta,
    phi,
    visible:
      tz > 0.22 &&
      Math.abs(theta) < Math.PI * 0.48 &&
      Math.abs(phi) < Math.PI * 0.48,
  };
}

export const BentoClusterCanvas: React.FC<BentoClusterCanvasProps> = ({
  resetSignal,
  paused,
  onSelectProject,
  onResetOrigin,
  onOpenContact,
  onOpenProjectsIndex,
}) => {
  const isDesktop = useIsDesktop();
  const stageRef = useRef<HTMLDivElement>(null);
  const gridCanvasRef = useRef<HTMLCanvasElement>(null);
  const clusterRefs = useRef<(HTMLDivElement | null)[]>([]);
  const latRef = useRef<HTMLSpanElement>(null);
  const lngRef = useRef<HTMLSpanElement>(null);

  const [isDragging, setIsDragging] = useState(false);

  // 12 dome slots cycling cleanly through the 6 projects with no adjacent duplicates
  const slots = useMemo(() => {
    const pattern = [
      [0, 1, 2, 3],
      [4, 5, 0, 1],
      [2, 3, 4, 5],
    ];
    const list: { key: string; col: number; row: number; project: ProjectItem }[] = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const p = PROJECTS[pattern[r][c] % PROJECTS.length];
        list.push({ key: `${r}-${c}-${p.id}`, col: c, row: r, project: p });
      }
    }
    return list;
  }, []);

  // Camera state in mutable refs for 60fps zero-rerender panning
  const camRef = useRef({
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
  });

  const dragRef = useRef({
    active: false,
    captured: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    movedDistance: 0,
  });

  // Reset camera smoothly to origin (0, 0) when resetSignal increments
  useEffect(() => {
    if (resetSignal > 0) {
      camRef.current.targetX = 0;
      camRef.current.targetY = 0;
    }
  }, [resetSignal]);

  // Main requestAnimationFrame loop: draws curved spherical grid lines + projects DOM clusters
  useEffect(() => {
    let rafId = 0;

    const getRootFontSize = () => {
      const fs = parseFloat(getComputedStyle(document.documentElement).fontSize);
      return Number.isFinite(fs) && fs > 0 ? fs : 10;
    };

    const tick = () => {
      const cam = camRef.current;
      const lerp = 0.11;
      cam.x += (cam.targetX - cam.x) * lerp;
      cam.y += (cam.targetY - cam.y) * lerp;

      // Update live London coordinates (desktop only)
      if (latRef.current && lngRef.current) {
        const lat = BASE_LAT + cam.y * 0.00018;
        const lng = BASE_LNG - cam.x * 0.00024;
        latRef.current.textContent = lat.toFixed(6);
        lngRef.current.textContent = lng.toFixed(6);
      }

      const stage = stageRef.current;
      if (stage) {
        const stageW = stage.clientWidth;
        const stageH = stage.clientHeight;
        const rem = getRootFontSize();

        const clusterW = (isDesktop ? 55 : 25) * rem;
        const clusterH = clusterW * 0.5;
        // Tighter visual dome spacing so 3 rows (horizon, mid, foreground) are visible simultaneously
        const gapX = (isDesktop ? 16 : 10) * rem;
        const gapY = (isDesktop ? 17 : 11) * rem;

        const strideX = clusterW + gapX;
        const strideY = clusterH + gapY;
        const periodX = strideX * COLS;
        const periodY = strideY * ROWS;

        /* 1. DRAW CURVED SPHERICAL GRID LINES ON 2D CANVAS */
        const canvas = gridCanvasRef.current;
        if (canvas && stageW > 0 && stageH > 0) {
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          const targetW = Math.round(stageW * dpr);
          const targetH = Math.round(stageH * dpr);
          if (canvas.width !== targetW || canvas.height !== targetH) {
            canvas.width = targetW;
            canvas.height = targetH;
          }

          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, stageW, stageH);

            // Tighter architectural grid subdivisions matching Griflan Labs wireframe
            const gridStepX = strideX / 8;
            const gridStepY = strideY / 6;

            const offsetU = ((cam.x % gridStepX) + gridStepX) % gridStepX;
            const offsetV = ((cam.y % gridStepY) + gridStepY) % gridStepY;

            const spanU = stageW * 1.5;
            const spanV = stageH * 1.85;

            ctx.lineWidth = 1;

            // Curved Longitude lines (vertical curves converging toward top horizon)
            for (let u = -spanU + offsetU; u <= spanU; u += gridStepX) {
              let started = false;
              ctx.beginPath();
              for (let v = -spanV; v <= spanV; v += gridStepY * 0.35) {
                const p = projectToDome(u, v, stageW, stageH, isDesktop);
                if (!p.visible) {
                  started = false;
                  continue;
                }
                if (!started) {
                  ctx.moveTo(p.screenX, p.screenY);
                  started = true;
                } else {
                  ctx.lineTo(p.screenX, p.screenY);
                }
              }
              ctx.strokeStyle = "rgba(105, 102, 92, 0.45)";
              ctx.stroke();
            }

            // Curved Latitude lines (horizontal arcs across the dome)
            for (let v = -spanV + offsetV; v <= spanV; v += gridStepY) {
              let started = false;
              let avgTz = 0;
              let samples = 0;
              ctx.beginPath();
              for (let u = -spanU; u <= spanU; u += gridStepX * 0.4) {
                const p = projectToDome(u, v, stageW, stageH, isDesktop);
                if (!p.visible) {
                  started = false;
                  continue;
                }
                avgTz += p.tz;
                samples++;
                if (!started) {
                  ctx.moveTo(p.screenX, p.screenY);
                  started = true;
                } else {
                  ctx.lineTo(p.screenX, p.screenY);
                }
              }
              if (samples > 0) {
                const fade = smoothstep(0.22, 0.72, avgTz / samples);
                ctx.strokeStyle = `rgba(105, 102, 92, ${(0.16 + fade * 0.42).toFixed(3)})`;
                ctx.stroke();
              }
            }
          }
        }

        /* 2. PROJECT DOM BENTO CLUSTERS ONTO THE EXACT SAME CURVED DOME */
        for (let i = 0; i < slots.length; i++) {
          const el = clusterRefs.current[i];
          if (!el) continue;

          const { col, row } = slots[i];
          const baseU = (col - 1.5) * strideX;
          const baseV = (row - 1.0) * strideY;

          const wu = wrapValue(baseU + cam.x, periodX);
          const wv = wrapValue(baseV + cam.y, periodY);

          const p = projectToDome(wu, wv, stageW, stageH, isDesktop);
          const horizonFade = smoothstep(0.24, 0.56, p.tz);

          if (!p.visible || horizonFade <= 0.02) {
            el.style.opacity = "0";
            el.style.pointerEvents = "none";
            continue;
          }

          // Surface tangent tilt matching the spherical curvature & steep top foreshortening
          const rotY = (p.theta * 180) / Math.PI * (isDesktop ? 0.58 : 0.4);
          const rotX = (-p.phi * 180) / Math.PI * (isDesktop ? 0.85 : 0.5) - (isDesktop ? 22 : 10);
          const domScale = p.scale * (isDesktop ? 0.66 : 0.88);

          el.style.opacity = horizonFade.toFixed(3);
          el.style.pointerEvents = horizonFade > 0.35 ? "auto" : "none";
          el.style.zIndex = String(Math.round(p.tz * 100));
          el.style.transform = `translate3d(${p.screenX.toFixed(1)}px, ${p.screenY.toFixed(1)}px, 0) translate(-50%, -50%) perspective(1200px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(${domScale.toFixed(4)})`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isDesktop, slots]);

  // Two-finger trackpad & mouse wheel panning
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const handleWheel = (e: WheelEvent) => {
      if (paused) return;
      e.preventDefault();
      camRef.current.targetX -= e.deltaX * 1.1;
      camRef.current.targetY -= e.deltaY * 1.1;
    };

    stage.addEventListener("wheel", handleWheel, { passive: false });
    return () => stage.removeEventListener("wheel", handleWheel);
  }, [paused]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (paused) return;
    if ((e.target as HTMLElement).closest("[data-canvas-ui='true']")) return;

    dragRef.current = {
      active: true,
      captured: false,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      movedDistance: 0,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    dragRef.current.movedDistance += Math.hypot(dx, dy);

    if (!dragRef.current.captured && dragRef.current.movedDistance > 6) {
      dragRef.current.captured = true;
      setIsDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture errors
      }
    }

    if (dragRef.current.captured) {
      camRef.current.targetX += dx * 1.15;
      camRef.current.targetY += dy * 1.15;
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    const wasCaptured = dragRef.current.captured;
    dragRef.current.active = false;
    dragRef.current.captured = false;
    setIsDragging(false);
    if (wasCaptured) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if capture already released
      }
    }
  };

  const handleClusterClick = (project: ProjectItem) => {
    if (dragRef.current.movedDistance > 8) return;
    onSelectProject(project);
  };

  return (
    <main
      ref={stageRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`fixed inset-x-0 bottom-0 top-[9rem] overflow-hidden bg-[#181616] select-none touch-none ${
        isDesktop ? "!top-[18rem]" : ""
      } ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
      aria-label="Interactive 2D project cluster canvas"
    >
      {/* Curved Spherical Wireframe Latitude/Longitude Grid Canvas */}
      <canvas
        ref={gridCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Horizon & edge atmospheric vignette matching Griflan Labs depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[15]"
        style={{
          background:
            "linear-gradient(180deg, rgba(24,22,22,0.82) 0%, rgba(24,22,22,0.12) 14%, rgba(24,22,22,0) 32%, rgba(24,22,22,0) 82%, rgba(24,22,22,0.5) 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[15]"
        style={{
          background:
            "radial-gradient(ellipse 92% 78% at 50% 66%, rgba(24,22,22,0) 64%, rgba(24,22,22,0.88) 100%)",
        }}
      />

      {/* Live X/Y coordinate readout (desktop only) */}
      <div className="studio-desktop-flex pointer-events-none fixed inset-x-0 top-[18rem] z-[110] items-center justify-between px-[4rem] pt-[5.5rem]">
        <span
          ref={latRef}
          className="font-ui-mono text-[1.4rem] leading-none text-[#46443d]"
        >
          {BASE_LAT.toFixed(6)}
        </span>
        <span
          ref={lngRef}
          className="font-ui-mono text-[1.4rem] leading-none text-[#46443d]"
        >
          {BASE_LNG.toFixed(6)}
        </span>
      </div>

      {/* Curved Dome Bento Clusters */}
      {slots.map((slot, index) => {
        const { project } = slot;
        const [f0, f1, f2, f3, f4, f5] = project.frames;
        const isInterview = project.type === "INTERVIEW BRIEF";

        return (
          <div
            key={slot.key}
            ref={(el) => {
              clusterRefs.current[index] = el;
            }}
            onClick={() => handleClusterClick(project)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelectProject(project);
              }
            }}
            aria-label={`Open ${project.title} case study (${project.type})`}
            className="group absolute left-0 top-0 will-change-transform focus:outline-none"
            style={{
              width: isDesktop ? "55rem" : "25rem",
              transformOrigin: "center center",
            }}
          >
            {/* Tight 6-tile Bento Collage (1.064% gap, 0.5rem rounded corners) */}
            <div className="relative flex w-full flex-col gap-[0.58rem] transition-transform duration-300 ease-out group-hover:scale-[1.02]">
              {/* Row 1: 2:1 wide (48.936%) + 1:1 square (24.468%) + 1:1 square (24.468%) */}
              <div className="flex w-full gap-[1.064%]">
                <div className="group/tile relative aspect-[2/1] w-[48.936%] overflow-hidden rounded-[0.5rem] shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:scale-[1.012]">
                  <ProjectTileVisual frame={f0} size="cluster" />
                </div>
                <div className="group/tile relative aspect-square w-[24.468%] overflow-hidden rounded-[0.5rem] shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:scale-[1.012]">
                  <ProjectTileVisual frame={f1} size="cluster" />
                </div>
                <div className="group/tile relative aspect-square w-[24.468%] overflow-hidden rounded-[0.5rem] shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:scale-[1.012]">
                  <ProjectTileVisual frame={f2} size="cluster" />
                </div>
              </div>

              {/* Row 2: 1:1 square (24.468%) + 1:1 square (24.468%) + 2:1 wide (48.936%) */}
              <div className="flex w-full gap-[1.064%]">
                <div className="group/tile relative aspect-square w-[24.468%] overflow-hidden rounded-[0.5rem] shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:scale-[1.012]">
                  <ProjectTileVisual frame={f3} size="cluster" />
                </div>
                <div className="group/tile relative aspect-square w-[24.468%] overflow-hidden rounded-[0.5rem] shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:scale-[1.012]">
                  <ProjectTileVisual frame={f4} size="cluster" />
                </div>
                <div className="group/tile relative aspect-[2/1] w-[48.936%] overflow-hidden rounded-[0.5rem] shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:scale-[1.012]">
                  <ProjectTileVisual frame={f5} size="cluster" />
                </div>
              </div>

              {/* Clean Floating Hover Pill (hidden until hover/focus so grid stays pure like Griflan Labs) */}
              <div className="pointer-events-none absolute -bottom-[1.6rem] left-1/2 z-30 flex -translate-x-1/2 items-center gap-[0.8rem] whitespace-nowrap rounded-full border border-[#fffddb26] bg-[#181616]/90 px-[1.6rem] py-[0.65rem] opacity-0 shadow-2xl backdrop-blur-md transition-all duration-250 group-hover:-bottom-[1.2rem] group-hover:opacity-100 group-focus-visible:-bottom-[1.2rem] group-focus-visible:opacity-100">
                <span className="font-ui-mono text-[1.2rem] text-[#fffddb]">
                  {project.title}
                </span>
                <span className="font-ui-mono text-[1.1rem] text-[#46443d]">
                  —
                </span>
                {isInterview ? (
                  <span className="rounded-full border border-[#fffddb26] px-[0.7rem] py-[0.1rem] font-ui-mono text-[1rem] text-[#fffddb80]">
                    {project.type}
                  </span>
                ) : (
                  <span className="font-ui-mono text-[1.1rem] text-[#ff3831]">
                    {project.type}
                  </span>
                )}
                <span className="font-ui-mono text-[1.1rem] text-[#fffddb80]">
                  · {project.industry}
                </span>
              </div>
            </div>
          </div>
        );
      })}

      {/* DESKTOP BOTTOM-LEFT FLOATING RESET BUTTON (9rem circular) */}
      <button
        type="button"
        data-canvas-ui="true"
        onClick={onResetOrigin}
        title="Reset camera to origin (0, 0)"
        aria-label="Reset camera to origin"
        className="studio-desktop-flex fixed bottom-[2.5rem] left-[2.5rem] z-20 h-[9rem] w-[9rem] items-center justify-center rounded-full border border-[#fffddb26] bg-[#1816164d] shadow-[0.3rem_0.5rem_1.2rem_0_rgba(0,0,0,0.4)] backdrop-blur-md transition-all duration-300 hover:border-[#fffddb80] hover:bg-[#18161699] active:scale-95"
      >
        <WireframeGlobe label="D" className="h-[6.4rem] w-[6.4rem]" spin />
      </button>

      {/* DESKTOP BOTTOM-CENTER FLOATING GLASS TICKER PILL */}
      <div
        data-canvas-ui="true"
        className="studio-desktop-flex fixed bottom-[2.5rem] left-1/2 z-20 h-[5rem] w-[53rem] -translate-x-1/2 items-center overflow-hidden rounded-[1rem] border border-white/[0.14] bg-black/40 backdrop-blur-md"
      >
        <div className="ticker-edge-mask flex w-full items-center overflow-hidden">
          <div className="animate-studio-marquee">
            <span className="whitespace-nowrap pr-[1rem] font-ui-mono text-[1.2rem] tracking-[0.05em] text-[#fffddb]">
              {TICKER_TEXT}
              {TICKER_TEXT}
            </span>
            <span
              className="whitespace-nowrap pr-[1rem] font-ui-mono text-[1.2rem] tracking-[0.05em] text-[#fffddb]"
              aria-hidden="true"
            >
              {TICKER_TEXT}
              {TICKER_TEXT}
            </span>
          </div>
        </div>
      </div>

      {/* MOBILE BOTTOM DOCK (bottom 2rem, inset-x 2rem) */}
      <div
        data-canvas-ui="true"
        className="studio-mobile fixed inset-x-[2rem] bottom-[2rem] z-20 items-center justify-between gap-[1.2rem]"
      >
        <button
          type="button"
          onClick={onOpenContact}
          className="flex h-[5rem] flex-1 items-center justify-center rounded-[0.75rem] bg-[#ff3831] font-display-serif text-[1.8rem] text-[#fffddb] shadow-lg active:scale-[0.98]"
        >
          Start A Project
        </button>
        <button
          type="button"
          onClick={onOpenProjectsIndex}
          className="flex h-[5rem] w-[5rem] flex-col items-center justify-center rounded-[0.75rem] border border-white/[0.16] bg-[#181616]/75 backdrop-blur-md active:scale-95"
          aria-label="Open Projects Index"
          title="Projects"
        >
          <span className="grid grid-cols-2 gap-[0.35rem]">
            <span className="h-[0.5rem] w-[0.5rem] rounded-[1px] bg-[#fffddb]" />
            <span className="h-[0.5rem] w-[0.5rem] rounded-[1px] bg-[#fffddb]" />
            <span className="h-[0.5rem] w-[0.5rem] rounded-[1px] bg-[#fffddb]" />
            <span className="h-[0.5rem] w-[0.5rem] rounded-[1px] bg-[#ff3831]" />
          </span>
        </button>
      </div>
    </main>
  );
};
