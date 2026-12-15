import React, { useEffect, useMemo, useRef } from "react";
import { PROJECTS, ProjectItem } from "@/data/projects";

interface WorkSliderProps {
  activeIndex: number;
  onChangeIndex: (index: number) => void;
  onOpenProject: (project: ProjectItem) => void;
  onHoverCard: (hovering: boolean) => void;
}

const COUNT = PROJECTS.length;
const mod = (n: number) => ((n % COUNT) + COUNT) % COUNT;
/** Signed shortest distance from the scrub position to slide i, wrapped to [-COUNT/2, COUNT/2]. */
const wrapDelta = (i: number, pos: number) => {
  let d = i - pos;
  d = ((((d + COUNT / 2) % COUNT) + COUNT) % COUNT) - COUNT / 2;
  return d;
};
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Greedy word-wrap so display titles stay within the stage at 112px. */
function wrapTitle(title: string, max = 15): string[] {
  const words = title.split(" ");
  const lines: string[] = [];
  let cur = "";
  words.forEach((w) => {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length > max && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = next;
    }
  });
  if (cur) lines.push(cur);
  return lines;
}

const getPx = () => {
  const w = window.innerWidth;
  if (w <= 600) return w / 375;
  return Math.min(Math.max(w, 1440), 2560) / 1440;
};

export const WorkSlider: React.FC<WorkSliderProps> = ({
  activeIndex,
  onChangeIndex,
  onOpenProject,
  onHoverCard,
}) => {
  const posRef = useRef(activeIndex);
  const targetRef = useRef(activeIndex);
  const shownRef = useRef(activeIndex);
  const idleRef = useRef<number | null>(null);
  const dragRef = useRef<{ x: number; y: number; moved: number } | null>(null);

  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imgRefs = useRef<(HTMLDivElement | null)[]>([]);
  const textRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pagerItemRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const numRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const titles = useMemo(() => PROJECTS.map((p) => wrapTitle(p.title)), []);

  // Continuous scrub loop (lerped position drives slides, characters, pager)
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const px = getPx();
      posRef.current += (targetRef.current - posRef.current) * 0.085;
      if (Math.abs(targetRef.current - posRef.current) < 0.0005) {
        posRef.current = targetRef.current;
      }
      const pos = posRef.current;

      const nearest = mod(Math.round(pos));
      if (nearest !== shownRef.current) {
        shownRef.current = nearest;
        onChangeIndex(nearest);
      }

      for (let i = 0; i < COUNT; i++) {
        const d = wrapDelta(i, pos);
        const slide = slideRefs.current[i];
        const img = imgRefs.current[i];
        const text = textRefs.current[i];

        if (slide && img) {
          if (Math.abs(d) >= 1) {
            slide.style.visibility = "hidden";
          } else {
            slide.style.visibility = "visible";
            if (d > 0) {
              // Incoming slide wipes up from the bottom edge over the current one
              slide.style.zIndex = "2";
              slide.style.clipPath = `inset(${(d * 100).toFixed(2)}% 0 0 0)`;
              img.style.transform = `translate3d(0, ${(-d * 14).toFixed(2)}%, 0) scale(${(1 + d * 0.12).toFixed(4)})`;
              img.style.filter = "none";
            } else {
              // Outgoing slide recedes underneath
              slide.style.zIndex = "1";
              slide.style.clipPath = "inset(0 0 0 0)";
              img.style.transform = `translate3d(0, ${(-d * -6).toFixed(2)}%, 0) scale(${(1 + -d * 0.1).toFixed(4)})`;
              img.style.filter = `brightness(${(1 + d * 0.65).toFixed(3)})`;
            }
          }
        }

        if (text) {
          if (Math.abs(d) >= 1.05) {
            text.style.visibility = "hidden";
          } else {
            text.style.visibility = "visible";
            const chars = text.querySelectorAll<HTMLElement>("[data-ch]");
            const n = chars.length;
            chars.forEach((c, ci) => {
              // per-character stagger: later characters trail the scrub
              const lag = 1 + (ci / Math.max(1, n)) * 0.55;
              const y = clamp(d * 118 * lag, -125, 125);
              c.style.transform = `translate3d(0, ${y.toFixed(2)}%, 0)`;
            });
            const meta = text.querySelector<HTMLElement>("[data-meta]");
            if (meta) {
              meta.style.transform = `translate3d(0, ${clamp(d * 160, -160, 160).toFixed(2)}%, 0)`;
            }
          }
        }

        const item = pagerItemRefs.current[i];
        if (item) {
          item.style.transform = `translate3d(${(d * 30 * px).toFixed(2)}px, 0, 0)`;
          const k = clamp(Math.abs(d) * 1.6, 0, 1);
          const bar = barRefs.current[i];
          const num = numRefs.current[i];
          if (bar) bar.style.opacity = String(k);
          if (num) num.style.opacity = String(1 - k);
          item.style.visibility = Math.abs(d) > 3.9 ? "hidden" : "visible";
        }
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onChangeIndex]);

  const scheduleSnap = () => {
    if (idleRef.current) window.clearTimeout(idleRef.current);
    idleRef.current = window.setTimeout(() => {
      targetRef.current = Math.round(targetRef.current);
    }, 130);
  };

  // Wheel / trackpad scrubbing
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      targetRef.current += clamp(delta, -140, 140) * 0.0022;
      scheduleSnap();
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, []);

  // Keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (["ArrowRight", "ArrowDown"].includes(e.key)) {
        e.preventDefault();
        targetRef.current = Math.round(targetRef.current) + 1;
      } else if (["ArrowLeft", "ArrowUp"].includes(e.key)) {
        e.preventDefault();
        targetRef.current = Math.round(targetRef.current) - 1;
      } else if (e.key === "Enter") {
        onOpenProject(PROJECTS[mod(Math.round(targetRef.current))]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onOpenProject]);

  const onPointerDown = (e: React.PointerEvent) => {
    dragRef.current = { x: e.clientX, y: e.clientY, moved: 0 };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    d.x = e.clientX;
    d.y = e.clientY;
    const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    d.moved += Math.abs(delta);
    if (d.moved > 6) {
      targetRef.current -= delta / (window.innerWidth * 0.55);
      scheduleSnap();
    }
  };
  const onPointerUp = () => {
    const d = dragRef.current;
    dragRef.current = null;
    if (d && d.moved <= 6) {
      onHoverCard(false);
      onOpenProject(PROJECTS[mod(Math.round(targetRef.current))]);
    }
  };

  return (
    <section
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={() => {
        dragRef.current = null;
        onHoverCard(false);
      }}
      onPointerEnter={() => onHoverCard(true)}
      className="fixed inset-0 select-none overflow-hidden bg-[#0b0b0b] touch-none"
      aria-label="Project Slider"
    >
      {/* Full-bleed slides */}
      {PROJECTS.map((p, i) => (
        <div
          key={p.id}
          ref={(el) => (slideRefs.current[i] = el)}
          className="absolute inset-0 overflow-hidden"
          style={{ visibility: i === activeIndex ? "visible" : "hidden" }}
        >
          <div
            ref={(el) => (imgRefs.current[i] = el)}
            className="absolute inset-0 will-change-transform"
            style={p.cover || p.coverVideo ? undefined : { background: p.coverBg }}
          >
            {p.coverVideo ? (
              <video
                src={p.coverVideo}
                poster={p.cover}
                autoPlay
                loop
                muted
                playsInline
                className="h-full w-full object-cover"
              />
            ) : (
              p.cover && (
                <img
                  src={p.cover}
                  alt={p.title}
                  draggable={false}
                  className="h-full w-full object-cover"
                />
              )
            )}
          </div>
          <div className="absolute inset-0 bg-black/55" />
        </div>
      ))}

      {/* Display titles + mono meta (scrubbed per character) */}
      <div
        className="pointer-events-none absolute inset-0 z-30"
        style={{ color: "#ed1d30" }}
      >
        {PROJECTS.map((p, i) => (
          <div
            key={p.id}
            ref={(el) => (textRefs.current[i] = el)}
            className="absolute inset-0 flex flex-col items-center justify-center"
            style={{ visibility: i === activeIndex ? "visible" : "hidden" }}
          >
            <h2
              className="slide-title m-0"
              style={{ mixBlendMode: "difference" }}
            >
              {titles[i].map((line, li) => (
                <span
                  key={li}
                  className="block overflow-hidden"
                  style={{ marginBottom: "-0.125em" }}
                >
                  <span className="flex justify-center whitespace-pre">
                    {line.split("").map((ch, ci) => (
                      <span
                        key={ci}
                        data-ch
                        className="block"
                        style={{ paddingBottom: "0.125em", willChange: "transform" }}
                      >
                        {ch}
                      </span>
                    ))}
                  </span>
                </span>
              ))}
            </h2>
            <div className="mt-[18px] overflow-hidden">
              <p
                data-meta
                className="slide-meta m-0 bg-[#0b0b0b] px-[12px] py-[6px] will-change-transform"
              >
                {p.type} · {p.industry} / {p.year}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Middle-right drag / scroll indicator */}
      <div
        onPointerDown={(e) => e.stopPropagation()}
        onPointerUp={(e) => e.stopPropagation()}
        onPointerEnter={() => onHoverCard(false)}
        onPointerLeave={() => onHoverCard(true)}
        className="fixed right-[20px] top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-[8px] rounded-[2px] border border-[#ed1d30]/30 bg-[#0b0b0b]/85 px-[7px] py-[10px] text-[#ed1d30] backdrop-blur-sm md:flex"
        aria-label="Drag or scroll vertically to browse projects"
      >
        <button
          type="button"
          aria-label="Previous project"
          onClick={() => {
            targetRef.current = Math.round(targetRef.current) - 1;
          }}
          className="cursor-pointer p-[2px] opacity-75 transition-opacity hover:opacity-100"
        >
          <svg
            width="10"
            height="6"
            viewBox="0 0 10 6"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M1 5L5 1L9 5"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <div
          className="relative flex h-[28px] w-[14px] items-center justify-center rounded-full border border-[#ed1d30]/55"
          aria-hidden="true"
        >
          <span className="slider-cue-dot block h-[6px] w-[2px] rounded-full bg-[#ed1d30]" />
        </div>

        <button
          type="button"
          aria-label="Next project"
          onClick={() => {
            targetRef.current = Math.round(targetRef.current) + 1;
          }}
          className="cursor-pointer p-[2px] opacity-75 transition-opacity hover:opacity-100"
        >
          <svg
            width="10"
            height="6"
            viewBox="0 0 10 6"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M1 1L5 5L9 1"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <span className="mono text-[8px] tracking-[0.14em] text-[#ed1d30]/75 [writing-mode:vertical-rl]">
          DRAG / SCROLL
        </span>
      </div>

      {/* Scrolling pager (bars + active number) */}
      <div
        className="blend pager pointer-events-none"
        aria-hidden="true"
        style={{
          width: "calc(229 * var(--px))",
          WebkitMaskImage:
            "linear-gradient(90deg, transparent 0%, #000 22%, #000 78%, transparent 100%)",
          maskImage:
            "linear-gradient(90deg, transparent 0%, #000 22%, #000 78%, transparent 100%)",
        }}
      >
        <div className="relative h-full w-full">
          {PROJECTS.map((p, i) => (
            <span
              key={p.id}
              ref={(el) => (pagerItemRefs.current[i] = el)}
              className="absolute left-1/2 top-0 h-full w-0 will-change-transform"
            >
              <span
                ref={(el) => (barRefs.current[i] = el)}
                className="absolute left-0 top-[1.5px] block h-[11px] w-[1.5px] -translate-x-1/2 bg-[#ed1d30]"
                style={{ opacity: 1 }}
              />
              <span
                ref={(el) => (numRefs.current[i] = el)}
                className="mono absolute left-0 top-0 -translate-x-1/2 leading-[14px]"
                style={{ opacity: 0 }}
              >
                {String(i + 1).padStart(3, "0")}
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};
