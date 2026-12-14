import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PROJECTS } from "@/data/projects";

export type ActivePage = "work" | "profile" | "connect";
export type WorkViewMode = "slider" | "gallery";

interface SiteChromeProps {
  activePage: ActivePage;
  viewMode: WorkViewMode;
  hasOpenCase: boolean;
  cursorVisible: boolean;
  cursorLabel?: string;
  onNavigate: (page: ActivePage) => void;
  onSwitchView: (mode: WorkViewMode) => void;
  onCloseCase: () => void;
}

const PillDot: React.FC = () => (
  <svg className="pill-dot" viewBox="0 0 3.11171 4" aria-hidden="true">
    <path d="M1.55585 4C0.602961 4 0 3.23015 0 2.00269C0 0.769852 0.602961 0 1.55585 0C2.50875 0 3.11171 0.769852 3.11171 2.00269C3.11171 3.23015 2.50875 4 1.55585 4Z" />
  </svg>
);

export const SiteChrome: React.FC<SiteChromeProps> = ({
  activePage,
  viewMode,
  hasOpenCase,
  cursorVisible,
  cursorLabel = "View Case",
  onNavigate,
  onSwitchView,
  onCloseCase,
}) => {
  const [londonTime, setLondonTime] = useState<string>("");
  const [loadPct, setLoadPct] = useState(0);
  const [loaded, setLoaded] = useState(false);

  const cursorRef = useRef<HTMLDivElement>(null);
  const pointerPos = useRef({ x: -200, y: -200, cx: -200, cy: -200 });

  // Brief editorial preloader 0% -> 100%
  useEffect(() => {
    let pct = 0;
    const interval = setInterval(() => {
      pct = Math.min(100, pct + Math.floor(14 + Math.random() * 18));
      setLoadPct(pct);
      if (pct >= 100) {
        clearInterval(interval);
        setTimeout(() => setLoaded(true), 220);
      }
    }, 35);
    return () => clearInterval(interval);
  }, []);

  // Live London UK clock (Europe/London)
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    });
    const update = () => setLondonTime(fmt.format(new Date()));
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  // Smooth custom difference cursor
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointerPos.current.x = e.clientX;
      pointerPos.current.y = e.clientY;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let rafId = 0;
    const loop = () => {
      const p = pointerPos.current;
      p.cx += (p.x - p.cx) * 0.18;
      p.cy += (p.y - p.cy) * 0.18;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${p.cx.toFixed(1)}px, ${p.cy.toFixed(1)}px, 0) translate(-50%, -50%) scale(${cursorVisible ? 1 : 0})`;
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(rafId);
    };
  }, [cursorVisible]);

  const projectCount = String(PROJECTS.length).padStart(2, "0");

  return (
    <>
      {/* Preloader */}
      <AnimatePresence>
        {!loaded && (
          <motion.div
            key="preloader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[9996] flex items-center justify-center bg-[#0b0b0b] text-[#ed1d30]"
          >
            <div className="h3 tabular-nums">{loadPct}%</div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top-Left Brand Anchor */}
      <p className="blend h3 corner corner--tl">
        <button
          type="button"
          onClick={() => {
            onCloseCase();
            onNavigate("work");
          }}
          className="cursor-pointer uppercase transition-opacity hover:opacity-70"
        >
          Denzel Nwankwo
        </button>
      </p>

      {/* Top-Center (Bottom on Mobile) 3-Pill Navigation */}
      <nav className="blend menu" aria-label="Primary">
        <button
          type="button"
          onClick={() => {
            onCloseCase();
            onNavigate("work");
          }}
          className={`pill pill--menu ${activePage === "work" ? "is-active" : ""}`}
          aria-current={activePage === "work" ? "page" : undefined}
        >
          <span className="pill-label">
            <span>Work</span>
            <sup className="pill-count">({projectCount})</sup>
          </span>
          <PillDot />
        </button>

        <button
          type="button"
          onClick={() => {
            onCloseCase();
            onNavigate("profile");
          }}
          className={`pill pill--menu ${activePage === "profile" ? "is-active" : ""}`}
          aria-current={activePage === "profile" ? "page" : undefined}
        >
          <span>Profile</span>
          <PillDot />
        </button>

        <button
          type="button"
          onClick={() => {
            onCloseCase();
            onNavigate("connect");
          }}
          className={`pill pill--menu ${activePage === "connect" ? "is-active" : ""}`}
          aria-current={activePage === "connect" ? "page" : undefined}
        >
          <span>Connect</span>
          <PillDot />
        </button>
      </nav>

      {/* Top-Right: Either CLOSE (when case open) or SLIDER || LIST (on Work page) */}
      {hasOpenCase ? (
        <div className="blend h3 work-close">
          <button
            type="button"
            onClick={onCloseCase}
            className="work-close-btn uppercase"
          >
            Close [×]
          </button>
        </div>
      ) : activePage === "work" ? (
        <nav className="blend h3 view-switch" aria-label="View mode">
          <button
            type="button"
            onClick={() => onSwitchView("slider")}
            className={`view-switch-item uppercase ${
              viewMode === "slider" ? "is-active" : ""
            }`}
            aria-current={viewMode === "slider" ? "page" : undefined}
          >
            Slider
          </button>
          <span aria-hidden="true">||</span>
          <button
            type="button"
            onClick={() => onSwitchView("gallery")}
            className={`view-switch-item uppercase ${
              viewMode === "gallery" ? "is-active" : ""
            }`}
            aria-current={viewMode === "gallery" ? "page" : undefined}
          >
            List
          </button>
        </nav>
      ) : (
        <div className="blend h3 work-close">
          <button
            type="button"
            onClick={() => onNavigate("work")}
            className="work-close-btn uppercase"
          >
            Back to Work
          </button>
        </div>
      )}

      {/* Bottom-Left Live London Clock & Bottom-Right Copyright (shown on Work stage) */}
      {!hasOpenCase && activePage === "work" && (
        <>
          <p className="blend h3 corner corner--bl tabular-nums">
            LONDON, UK_{londonTime || "00:00:00"}
          </p>
          <p className="blend h3 corner corner--br">©2026</p>
        </>
      )}

      {/* Floating Custom Difference Cursor */}
      <div
        ref={cursorRef}
        aria-hidden="true"
        className="custom-cursor blend h3 pointer-events-none fixed left-0 top-0 z-50 transition-opacity duration-200"
        style={{
          transform: "translate3d(-200px, -200px, 0) scale(0)",
          opacity: cursorVisible ? 1 : 0,
        }}
      >
        {cursorLabel}
      </div>
    </>
  );
};
