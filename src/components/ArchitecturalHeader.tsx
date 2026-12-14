import React from "react";
import { TICKER_TEXT } from "@/data/projects";

export const WireframeGlobe: React.FC<{
  label?: string;
  className?: string;
  spin?: boolean;
}> = ({ label = "LDN", className = "h-[5.4rem] w-[5.4rem]", spin = true }) => (
  <div className={`relative flex items-center justify-center ${className}`}>
    <svg
      viewBox="-1 -1 2 2"
      fill="none"
      stroke="#fffddb4d"
      strokeWidth="1"
      className={`h-full w-full ${spin ? "animate-globe-spin" : ""}`}
      aria-hidden="true"
    >
      <circle cx="0" cy="0" r="0.96" vectorEffect="non-scaling-stroke" />
      <ellipse rx="0.34" ry="0.96" vectorEffect="non-scaling-stroke" />
      <ellipse rx="0.7" ry="0.96" vectorEffect="non-scaling-stroke" />
      <path
        d="M0 -0.96V0.96M-0.96 0H0.96M-0.82 -0.5H0.82M-0.82 0.5H0.82"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
    <span className="pointer-events-none absolute font-ui-mono text-[1.1rem] tracking-[0.12em] text-[#fffddb]">
      {label}
    </span>
  </div>
);

interface ArchitecturalHeaderProps {
  aboutOpen: boolean;
  contactOpen: boolean;
  hasActiveOverlay: boolean;
  onHome: () => void;
  onToggleAbout: () => void;
  onToggleContact: () => void;
}

export const ArchitecturalHeader: React.FC<ArchitecturalHeaderProps> = ({
  aboutOpen,
  contactOpen,
  hasActiveOverlay,
  onHome,
  onToggleAbout,
  onToggleContact,
}) => {
  return (
    <>
      {/* DESKTOP FIXED ARCHITECTURAL 11x3 GRID HEADER */}
      <header
        className="studio-desktop fixed inset-x-0 top-0 z-30 h-[18rem] border-b border-[#46443d] bg-[#181616] select-none"
        aria-label="Primary site header"
      >
        {/* Exact Griflan Labs 1px #46443d structural hairline dividers */}
        <div className="pointer-events-none absolute inset-0">
          {/* Full-height vertical lines at 9.091%, 36.364%, 63.636%, 90.909% */}
          <div className="absolute bottom-0 top-0 left-[9.091%] w-[1px] bg-[#46443d]" />
          <div className="absolute bottom-0 top-0 left-[36.364%] w-[1px] bg-[#46443d]" />
          <div className="absolute bottom-0 top-0 left-[63.636%] w-[1px] bg-[#46443d]" />
          <div className="absolute bottom-0 top-0 left-[90.909%] w-[1px] bg-[#46443d]" />

          {/* Top-row-only vertical splits at 4.545% and 95.455% */}
          <div className="absolute top-0 left-[4.545%] h-[33.333%] w-[1px] bg-[#46443d]" />
          <div className="absolute top-0 left-[95.455%] h-[33.333%] w-[1px] bg-[#46443d]" />

          {/* Horizontal lines at 33.333% (cols 1-4 and 8-11) */}
          <div className="absolute left-0 top-[33.333%] h-[1px] w-[36.364%] bg-[#46443d]" />
          <div className="absolute left-[63.636%] right-0 top-[33.333%] h-[1px] bg-[#46443d]" />

          {/* Horizontal lines at 66.667% (cols 2-4 and 8-10) */}
          <div className="absolute left-[9.091%] top-[66.667%] h-[1px] w-[27.273%] bg-[#46443d]" />
          <div className="absolute left-[63.636%] top-[66.667%] h-[1px] w-[27.273%] bg-[#46443d]" />
        </div>

        {/* 11-column x 3-row interactive grid matching Griflan Labs negative space */}
        <div className="relative z-10 grid h-full w-full grid-cols-11 grid-rows-3">
          {/* Col 1, Row 1 (2 sub-cols): HOME | ABOUT (red CLOSE when open) */}
          <div className="col-span-1 col-start-1 row-start-1 grid grid-cols-2">
            <button
              type="button"
              onClick={onHome}
              className="flex h-full w-full items-center justify-center font-ui-mono text-[1.4rem] text-[#fffddb] transition-colors hover:text-[#ff3831]"
            >
              HOME
            </button>
            <button
              type="button"
              onClick={onToggleAbout}
              className={`flex h-full w-full items-center justify-center font-ui-mono text-[1.4rem] transition-colors ${
                aboutOpen
                  ? "text-[#ff3831]"
                  : "text-[#fffddb] hover:text-[#ff3831]"
              }`}
            >
              {aboutOpen ? "CLOSE" : "ABOUT"}
            </button>
          </div>

          {/* Col 11, Row 1 (2 sub-cols): GH | LINK */}
          <div className="col-span-1 col-start-11 row-start-1 grid grid-cols-2">
            <a
              href="https://github.com/dnwankwo"
              target="_blank"
              rel="noreferrer"
              className="flex h-full w-full items-center justify-center font-ui-mono text-[1.4rem] text-[#fffddb] transition-colors hover:text-[#ff3831]"
              aria-label="GitHub profile"
            >
              GH
            </a>
            <a
              href="https://www.linkedin.com/in/dnwankwo"
              target="_blank"
              rel="noreferrer"
              className="flex h-full w-full items-center justify-center font-ui-mono text-[1.4rem] text-[#fffddb] transition-colors hover:text-[#ff3831]"
              aria-label="LinkedIn profile"
            >
              LINK
            </a>
          </div>

          {/* Col 1, Rows 2-3: Minimal rotating wireframe globe / LDN monogram */}
          <div className="col-span-1 col-start-1 row-span-2 row-start-2 flex items-center justify-center">
            <button
              type="button"
              onClick={onHome}
              title="London — Reset view"
              className="transition-transform duration-300 hover:scale-105"
            >
              <WireframeGlobe label="LDN" className="h-[6.6rem] w-[6.6rem]" />
            </button>
          </div>

          {/* Cols 2-4, Row 2: Centered serif tagline */}
          <div className="col-span-3 col-start-2 row-start-2 flex items-center justify-center px-[2rem]">
            <p className="font-display-serif text-[1.8rem] text-[#fffddb]">
              UI/UX + Brand + Code
            </p>
          </div>

          {/* Cols 5-7, Row 2 (open 3-row center bay): Centered Griflan-style wordmark */}
          <div className="col-span-3 col-start-5 row-span-3 row-start-1 flex items-center justify-center px-[2rem]">
            <button
              type="button"
              onClick={onHome}
              className="group flex items-baseline gap-[0.9rem] text-[#fffddb] transition-opacity hover:opacity-85"
              title="Reset canvas & return home"
            >
              <span className="font-body-sans text-[4.1rem] font-semibold tracking-[-0.04em] leading-none">
                Denzel
              </span>
              <span className="font-display-serif italic text-[4.3rem] font-normal tracking-[-0.02em] leading-none">
                Nwankwo
              </span>
            </button>
          </div>

          {/* Cols 8-10, Row 2: Centered serif tagline */}
          <div className="col-span-3 col-start-8 row-start-2 flex items-center justify-center px-[2rem]">
            <p className="font-display-serif text-[1.8rem] text-[#fffddb]">
              Designing Products That Ship
            </p>
          </div>

          {/* Col 11, Rows 2-3: Inset solid vermilion red CTA button "Start A Project" */}
          <div className="col-span-1 col-start-11 row-span-2 row-start-2 p-[1rem]">
            <button
              type="button"
              onClick={onToggleContact}
              className={`flex h-full w-full items-center justify-center rounded-[0.75rem] px-[1rem] text-center font-display-serif text-[1.8rem] leading-[1.15] text-[#fffddb] transition-all duration-200 ${
                contactOpen
                  ? "border border-[#ff3831] bg-[#181616] text-[#ff3831] hover:bg-[#ff3831]/10"
                  : "bg-[#ff3831] hover:brightness-110 active:scale-[0.98]"
              }`}
            >
              {contactOpen ? "Close" : "Start A Project"}
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE (< 1000px portrait) FIXED 5rem TOP BAR + 4rem MARQUEE TICKER */}
      <header className="studio-mobile-block fixed inset-x-0 top-0 z-30 bg-[#181616] select-none">
        {/* Top 5rem bar */}
        <div className="flex h-[5rem] items-center justify-between border-b border-[#46443d] px-[1.6rem]">
          <button
            type="button"
            onClick={onHome}
            className="flex items-baseline gap-[0.45rem] text-[#fffddb]"
          >
            <span className="font-body-sans text-[1.9rem] font-semibold tracking-[-0.04em] leading-none">
              Denzel
            </span>
            <span className="font-display-serif italic text-[2rem] leading-none">
              Nwankwo
            </span>
          </button>
          <button
            type="button"
            onClick={hasActiveOverlay && !aboutOpen ? onHome : onToggleAbout}
            className={`font-ui-mono text-[1.3rem] tracking-[0.06em] ${
              aboutOpen || hasActiveOverlay ? "text-[#ff3831]" : "text-[#fffddb]"
            }`}
          >
            {aboutOpen || hasActiveOverlay ? "CLOSE" : "ABOUT"}
          </button>
        </div>

        {/* Continuous mono marquee ticker strip (top: 5rem, height: 4rem) */}
        <div className="flex h-[4rem] items-center overflow-hidden border-b border-[#46443d] bg-[#181616]">
          <div className="animate-studio-marquee">
            <span className="whitespace-nowrap pr-[1rem] font-ui-mono text-[1.2rem] tracking-[0.05em] text-[#fffddb80]">
              {TICKER_TEXT}
              {TICKER_TEXT}
            </span>
            <span
              className="whitespace-nowrap pr-[1rem] font-ui-mono text-[1.2rem] tracking-[0.05em] text-[#fffddb80]"
              aria-hidden="true"
            >
              {TICKER_TEXT}
              {TICKER_TEXT}
            </span>
          </div>
        </div>
      </header>
    </>
  );
};
