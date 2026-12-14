import React, { useState } from "react";
import { ProjectMediaFrame } from "@/data/projects";

interface ProjectTileVisualProps {
  frame: ProjectMediaFrame;
  /** Compact mode inside the 2D cluster canvas vs full-size inside the Case Study gallery */
  size?: "cluster" | "gallery";
}

export const ProjectTileVisual: React.FC<ProjectTileVisualProps> = ({
  frame,
}) => {
  const [videoFailed, setVideoFailed] = useState(false);

  // Looping muted <video> support (e.g. Anubis Fitness hero slot) with graceful artboard fallback
  if (frame.videoSrc && !videoFailed) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#100e0e] [container-type:inline-size]">
        <video
          src={frame.videoSrc}
          autoPlay
          loop
          muted
          playsInline
          onError={() => setVideoFailed(true)}
          className="h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
        <div className="pointer-events-none absolute bottom-[5%] left-[5%] font-ui-mono text-[3.5cqw] tracking-[0.08em] text-[#fffddb]/80">
          ANUBIS FITNESS · LIVE REEL
        </div>
      </div>
    );
  }

  // Real image asset if present
  if (frame.imageSrc) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#141212]">
        <img
          src={frame.imageSrc}
          alt={frame.caption}
          loading="lazy"
          draggable={false}
          className="h-full w-full object-cover transition-transform duration-500 group-hover/tile:scale-[1.03]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
      </div>
    );
  }

  // Container-query proportional artboards: crisp at 61px mobile, 134px desktop, and 1000px+ gallery
  const wrap = (content: React.ReactNode) => (
    <div className="h-full w-full [container-type:inline-size]">{content}</div>
  );

  switch (frame.artboardId) {
    /* -------------------- ANUBIS FITNESS -------------------- */
    case "anubis-hero":
      return wrap(
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0e0c0c] p-[7%] text-[#fffddb]">
          <div
            className="pointer-events-none absolute -right-[12%] -top-[20%] h-[140%] w-[52%] -skew-x-[18deg] opacity-90"
            style={{
              background:
                "linear-gradient(160deg, #ff3831 0%, #991814 55%, #161111 100%)",
            }}
          />
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, transparent, transparent 22px, rgba(255,253,219,0.08) 22px, rgba(255,253,219,0.08) 23px)",
            }}
          />
          <div className="relative z-10 flex items-center justify-between font-ui-mono text-[3.4cqw] tracking-[0.1em] text-[#fffddb]/75">
            <span>ANUBIS FITNESS</span>
            <span className="rounded-full border border-[#fffddb]/30 bg-black/40 px-[2.5cqw] py-[0.6cqw] text-[2.8cqw]">
              ● REEL READY
            </span>
          </div>
          <div className="relative z-10">
            <div className="font-ui-mono text-[3.2cqw] tracking-[0.12em] text-[#ff3831]">
              STANMORE, UK · INDUSTRIAL
            </div>
            <div className="font-display-serif text-[10.5cqw] uppercase leading-[1.02] tracking-tight text-[#fffddb]">
              BUILT FOR IRON.
            </div>
          </div>
        </div>
      );

    case "anubis-mark":
      return wrap(
        <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#161313] p-[10%]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,56,49,0.22),transparent_65%)]" />
          <svg
            viewBox="0 0 120 120"
            className="relative z-10 h-[58%] w-[58%]"
            fill="none"
          >
            <polygon
              points="60,12 104,96 78,96 60,56 42,96 16,96"
              stroke="#fffddb"
              strokeWidth="4"
            />
            <polygon points="60,36 74,70 46,70" fill="#ff3831" />
            <line
              x1="24"
              y1="106"
              x2="96"
              y2="106"
              stroke="#46443d"
              strokeWidth="2"
            />
          </svg>
          <span className="relative z-10 mt-[6%] font-ui-mono text-[6.5cqw] tracking-[0.16em] text-[#fffddb]/70">
            ANUBIS / 01
          </span>
        </div>
      );

    case "anubis-metrics":
      return wrap(
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#ff3831] p-[10%] text-[#181616]">
          <span className="font-ui-mono text-[6.2cqw] tracking-[0.1em] opacity-80">
            POST-RELAUNCH
          </span>
          <div>
            <div className="font-display-serif text-[25cqw] leading-none">
              +30%
            </div>
            <div className="mt-[3%] font-ui-mono text-[6.2cqw] tracking-[0.04em]">
              ACTIVE MEMBERS
            </div>
          </div>
          <div className="border-t border-[#181616]/25 pt-[5%] font-ui-mono text-[5.8cqw]">
            -20% BOUNCE WK 1
          </div>
        </div>
      );

    case "anubis-stripe":
      return wrap(
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#1d1a19] p-[10%] text-[#fffddb]">
          <div className="flex items-center justify-between font-ui-mono text-[6cqw] text-[#fffddb]/60">
            <span>STRIPE</span>
            <span className="text-[#ff3831]">LIVE</span>
          </div>
          <div className="space-y-[6%]">
            <div className="rounded bg-[#fffddb]/10 px-[6%] py-[5%] font-ui-mono text-[5.5cqw] text-[#fffddb]/80">
              PRO TIER · £49
            </div>
            <div className="rounded border border-[#ff3831]/60 bg-[#ff3831]/15 px-[6%] py-[5%] font-ui-mono text-[5.5cqw] text-[#fffddb]">
              SIGN UP →
            </div>
          </div>
          <div className="font-ui-mono text-[5.5cqw] text-[#fffddb]/45">
            REACT + WP
          </div>
        </div>
      );

    case "anubis-mobile":
      return wrap(
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#121010] p-[8%]">
          <div className="flex h-[86%] w-[62%] flex-col justify-between rounded-[10%] border border-[#46443d] bg-[#1a1717] p-[8%] shadow-xl">
            <div className="mx-auto h-[4%] w-[36%] rounded-full bg-[#46443d]" />
            <div className="space-y-[10%]">
              <div className="h-[10%] w-3/4 rounded bg-[#ff3831]" />
              <div className="h-[7%] w-full rounded bg-[#fffddb]/25" />
              <div className="h-[7%] w-2/3 rounded bg-[#fffddb]/15" />
            </div>
            <div className="grid grid-cols-2 gap-[8%]">
              <div className="aspect-square rounded bg-[#fffddb]/10" />
              <div className="aspect-square rounded bg-[#ff3831]/30" />
            </div>
          </div>
        </div>
      );

    case "anubis-campaign":
      return wrap(
        <div className="relative flex h-full w-full items-center justify-between overflow-hidden bg-[#171414] p-[7%] text-[#fffddb]">
          <div className="flex h-full w-[56%] flex-col justify-between">
            <span className="font-ui-mono text-[3.4cqw] text-[#ff3831]">
              30+ ASSETS / MO
            </span>
            <div className="font-display-serif text-[7.5cqw] uppercase leading-[1.08]">
              IG · TIKTOK · LINKEDIN
            </div>
            <span className="font-ui-mono text-[3cqw] text-[#fffddb]/55">
              MODULAR CAMPAIGN SYSTEM
            </span>
          </div>
          <div className="grid h-full w-[38%] grid-cols-2 gap-[4%]">
            <div className="rounded bg-[#ff3831]/80" />
            <div className="rounded border border-[#46443d] bg-[#2a2624]" />
            <div className="rounded border border-[#46443d] bg-[#2a2624]" />
            <div className="rounded bg-[#fffddb]/15" />
          </div>
        </div>
      );

    /* -------------------- SADDINGTON BAYNES -------------------- */
    case "sb-modules":
      return wrap(
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#121214] p-[10%] text-[#fffddb]">
          <span className="font-ui-mono text-[6cqw] text-[#fffddb]/55">
            FRAMER
          </span>
          <div className="grid grid-cols-3 gap-[6%]">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="flex aspect-square items-center justify-center rounded-sm border border-[#fffddb]/20 bg-[#fffddb]/[0.06] font-ui-mono text-[5.5cqw] text-[#fffddb]/60"
              >
                0{i + 1}
              </div>
            ))}
          </div>
          <span className="font-ui-mono text-[5.8cqw] text-[#fffddb]/80">
            6 MODULES
          </span>
        </div>
      );

    case "sb-nav":
      return wrap(
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#1b1b1e] p-[10%] text-[#fffddb]">
          <span className="font-ui-mono text-[5.8cqw] text-[#fffddb]/50">
            FIGMA UX
          </span>
          <div className="space-y-[7%]">
            <div className="flex items-center gap-[8%]">
              <span className="h-[6cqw] w-[6cqw] shrink-0 rounded-full bg-[#fffddb]" />
              <span className="h-px flex-1 bg-[#fffddb]/30" />
              <span className="font-ui-mono text-[5.5cqw]">WORK</span>
            </div>
            <div className="flex items-center gap-[8%]">
              <span className="h-[6cqw] w-[6cqw] shrink-0 rounded-full bg-[#ff3831]" />
              <span className="h-px flex-1 bg-[#fffddb]/30" />
              <span className="font-ui-mono text-[5.5cqw]">CGI</span>
            </div>
            <div className="flex items-center gap-[8%]">
              <span className="h-[6cqw] w-[6cqw] shrink-0 rounded-full bg-[#fffddb]/40" />
              <span className="h-px flex-1 bg-[#fffddb]/30" />
              <span className="font-ui-mono text-[5.5cqw]">STUDIO</span>
            </div>
          </div>
          <span className="font-ui-mono text-[5.5cqw] text-[#fffddb]/45">
            6 PAGES
          </span>
        </div>
      );

    case "sb-cgi":
      return wrap(
        <div
          className="relative flex h-full w-full flex-col justify-end overflow-hidden p-[10%]"
          style={{
            background:
              "radial-gradient(circle at 35% 30%, #d4d6dc 0%, #5c606a 36%, #141518 82%)",
          }}
        >
          <span className="font-ui-mono text-[6cqw] tracking-[0.1em] text-[#fffddb]/90">
            3D / CGI
          </span>
        </div>
      );

    case "sb-grid":
      return wrap(
        <div
          className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#141416] p-[10%] text-[#fffddb]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,253,219,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,253,219,0.08) 1px, transparent 1px)",
            backgroundSize: "20% 20%",
          }}
        >
          <span className="font-ui-mono text-[5.8cqw] text-[#fffddb]/60">
            GRID SYSTEM
          </span>
          <span className="font-display-serif text-[18cqw] uppercase leading-none">
            12-COL
          </span>
        </div>
      );

    case "sb-gallery":
      return wrap(
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0f1012] p-[7%] text-[#fffddb]">
          <div className="flex items-center justify-between font-ui-mono text-[3.2cqw] text-[#fffddb]/60">
            <span>HORIZONTAL GALLERY</span>
            <span>← DRAG →</span>
          </div>
          <div className="flex h-[54%] items-stretch gap-[3%]">
            <div className="w-[38%] rounded border border-[#fffddb]/15 bg-gradient-to-br from-[#34373e] to-[#1a1c20]" />
            <div className="w-[38%] rounded border border-[#fffddb]/25 bg-gradient-to-br from-[#515660] to-[#23262c]" />
            <div className="w-[24%] rounded border border-[#fffddb]/10 bg-gradient-to-br from-[#2a2d33] to-[#16181c]" />
          </div>
          <div className="font-ui-mono text-[3cqw] text-[#fffddb]/45">
            SADDINGTONBAYNES.COM
          </div>
        </div>
      );

    /* -------------------- THE SILVER KING CLUB -------------------- */
    case "skc-hero":
      return wrap(
        <div
          className="relative flex h-full w-full flex-col justify-between overflow-hidden p-[7%] text-[#f3ebd9]"
          style={{
            background:
              "linear-gradient(145deg, #0b2236 0%, #143752 55%, #0c1f30 100%)",
          }}
        >
          <div className="flex items-center justify-between font-ui-mono text-[3.2cqw] tracking-[0.14em] text-[#d4b678]">
            <span>THE BAHAMAS</span>
            <span>CONCEPT</span>
          </div>
          <div>
            <div className="font-display-serif text-[8.5cqw] uppercase leading-[1.05] tracking-[0.04em] text-[#f3ebd9]">
              THE SILVER KING CLUB
            </div>
            <div className="mt-[2%] font-body-sans text-[3.8cqw] text-[#f3ebd9]/70">
              Private Coastal Sanctuary &amp; Resort Identity
            </div>
          </div>
        </div>
      );

    case "skc-crest":
      return wrap(
        <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#f3ebd9] p-[10%] text-[#0d2235]">
          <div className="flex h-[74%] w-[74%] flex-col items-center justify-center rounded-full border border-[#0d2235]/35">
            <span className="font-display-serif text-[18cqw] leading-none">
              SKC
            </span>
            <span className="mt-[4%] font-ui-mono text-[5.5cqw] tracking-[0.16em] text-[#9b7b3e]">
              NASSAU
            </span>
          </div>
        </div>
      );

    case "skc-cards":
      return wrap(
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#182836] p-[10%]">
          <div className="flex h-[58%] w-[82%] -rotate-6 flex-col justify-between rounded-sm border border-[#c8a86b]/50 bg-[#f3ebd9] p-[9%] shadow-2xl">
            <div className="font-display-serif text-[9.5cqw] uppercase leading-none text-[#0d2235]">
              Silver King
            </div>
            <div className="font-ui-mono text-[5cqw] tracking-[0.1em] text-[#8a6d36]">
              BAHAMAS
            </div>
          </div>
        </div>
      );

    case "skc-cap":
      return wrap(
        <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-[#10263a] p-[10%] text-[#f3ebd9]">
          <span className="font-ui-mono text-[6cqw] text-[#c8a86b]">MERCH</span>
          <div className="flex h-[46%] w-[58%] items-center justify-center rounded-t-full border-2 border-[#c8a86b]/70 bg-[#0a1a29]">
            <span className="font-display-serif text-[11cqw] text-[#f3ebd9]">
              SK
            </span>
          </div>
          <span className="font-ui-mono text-[5.4cqw] text-[#f3ebd9]/60">
            TWILL CAP
          </span>
        </div>
      );

    case "skc-type":
      return wrap(
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#e7dcc5] p-[10%] text-[#0d2235]">
          <span className="font-ui-mono text-[6cqw] text-[#0d2235]/60">
            PALETTE
          </span>
          <div className="font-display-serif text-[22cqw] leading-none">Aa</div>
          <div className="flex gap-[8%]">
            <span className="h-[11cqw] w-[11cqw] rounded-full bg-[#0d2235]" />
            <span className="h-[11cqw] w-[11cqw] rounded-full bg-[#c8a86b]" />
            <span className="h-[11cqw] w-[11cqw] rounded-full border border-[#0d2235]/20 bg-[#f3ebd9]" />
          </div>
        </div>
      );

    case "skc-hoarding":
      return wrap(
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0e2131] p-[7%] text-[#f3ebd9]">
          <div className="flex justify-between font-ui-mono text-[3cqw] tracking-[0.12em] text-[#c8a86b]">
            <span>SITE HOARDING · 24M</span>
            <span>COMING SOON</span>
          </div>
          <div className="flex items-center justify-between border-y border-[#c8a86b]/35 py-[4%]">
            <span className="font-display-serif text-[6.5cqw] uppercase tracking-[0.06em]">
              THE SILVER KING CLUB
            </span>
            <span className="font-ui-mono text-[3.2cqw] text-[#c8a86b]">
              24°N 77°W
            </span>
          </div>
          <span className="font-ui-mono text-[2.9cqw] text-[#f3ebd9]/50">
            ENVIRONMENTAL &amp; PRINT COLLATERAL
          </span>
        </div>
      );

    /* -------------------- THIS IS MIGRAINE. -------------------- */
    case "tim-hero":
      return wrap(
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#ebe6dc] p-[7%] text-[#1f2622]">
          <div className="flex items-center justify-between font-ui-mono text-[3.2cqw] text-[#55635b]">
            <span>HEALTHCARE · EDITORIAL</span>
            <span>WCAG AAA</span>
          </div>
          <div>
            <div className="font-display-serif text-[9.5cqw] uppercase leading-[1.02]">
              THIS IS MIGRAINE.
            </div>
            <div className="mt-[2%] font-body-sans text-[3.8cqw] text-[#1f2622]/70">
              Clarity, low-glare contrast, and calm pacing.
            </div>
          </div>
        </div>
      );

    case "tim-tokens":
      return wrap(
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#dde3dc] p-[10%] text-[#1f2622]">
          <span className="font-ui-mono text-[6cqw] text-[#4c5c52]">TOKENS</span>
          <div className="space-y-[8%]">
            <div className="h-[10cqw] rounded-full bg-[#1f2622]" />
            <div className="h-[10cqw] w-4/5 rounded-full bg-[#687a6f]" />
            <div className="h-[10cqw] w-3/5 rounded-full bg-[#b8c4bc]" />
          </div>
          <span className="font-ui-mono text-[5.5cqw] text-[#4c5c52]">
            LOW GLARE
          </span>
        </div>
      );

    case "tim-cards":
      return wrap(
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#f4efe6] p-[10%] text-[#1f2622]">
          <span className="inline-block w-fit rounded-full bg-[#d9e2dc] px-[8%] py-[3%] font-ui-mono text-[5.2cqw] text-[#2f4036]">
            AURA PHASE
          </span>
          <div className="font-display-serif text-[10cqw] leading-[1.2]">
            Gentle cues without harsh contrast.
          </div>
          <span className="font-ui-mono text-[5.2cqw] text-[#55635b]">
            2 MIN READ
          </span>
        </div>
      );

    case "tim-mode":
      return wrap(
        <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#262c28] p-[10%] text-[#e7e2d7]">
          <div className="flex items-center gap-[8%] rounded-full border border-[#e7e2d7]/25 px-[10%] py-[5%]">
            <span className="h-[8cqw] w-[8cqw] shrink-0 rounded-full bg-[#8fa196]" />
            <span className="font-ui-mono text-[5.5cqw] whitespace-nowrap">
              SOFT MODE
            </span>
          </div>
          <span className="mt-[8%] font-ui-mono text-[5.2cqw] text-[#e7e2d7]/55">
            LOW MOTION
          </span>
        </div>
      );

    case "tim-components":
      return wrap(
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#e5dfd3] p-[10%] text-[#1f2622]">
          <span className="font-ui-mono text-[5.8cqw] text-[#55635b]">
            UI SYSTEM
          </span>
          <div className="space-y-[8%]">
            <div className="rounded bg-[#1f2622] px-[8%] py-[6%] font-ui-mono text-[5.2cqw] text-[#f4efe6]">
              PRIMARY
            </div>
            <div className="rounded border border-[#1f2622]/30 px-[8%] py-[6%] font-ui-mono text-[5.2cqw]">
              SECONDARY
            </div>
          </div>
        </div>
      );

    case "tim-timeline":
      return wrap(
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#232825] p-[7%] text-[#ece7dc]">
          <span className="font-ui-mono text-[3.2cqw] text-[#8fa196]">
            EDITORIAL PACING SYSTEM
          </span>
          <div className="flex items-center gap-[2.5%]">
            {["01 PRODROME", "02 AURA", "03 ATTACK", "04 REST"].map((step) => (
              <div
                key={step}
                className="flex-1 rounded border border-[#ece7dc]/20 bg-[#ece7dc]/[0.05] px-[2%] py-[4%] text-center font-ui-mono text-[2.7cqw]"
              >
                {step}
              </div>
            ))}
          </div>
          <span className="font-ui-mono text-[2.9cqw] text-[#ece7dc]/50">
            INTERACTIVE PATIENT JOURNEY
          </span>
        </div>
      );

    /* -------------------- THE HITCHHIKER'S GUIDE -------------------- */
    case "hhg-hero":
      return wrap(
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#060b07] p-[7%] text-[#4af626]">
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(74,246,38,0.18) 3px, rgba(74,246,38,0.18) 4px)",
            }}
          />
          <div className="relative z-10 flex justify-between font-ui-mono text-[3.2cqw] text-[#4af626]/70">
            <span>SUB-ETHA OS v4.2</span>
            <span>[REDACTED] BRIEF</span>
          </div>
          <div className="relative z-10">
            <div className="font-ui-mono text-[9cqw] leading-none tracking-[0.06em] text-[#ffb000]">
              DON&apos;T PANIC_
            </div>
            <div className="mt-[2.5%] font-ui-mono text-[3.3cqw] text-[#4af626]/80">
              &gt; QUERY: EARTH // MOSTLY HARMLESS
            </div>
          </div>
        </div>
      );

    case "hhg-cli":
      return wrap(
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0a120c] p-[10%] font-ui-mono text-[#4af626]">
          <span className="text-[5.8cqw] text-[#4af626]/55">TERMINAL</span>
          <div className="space-y-[5%] text-[5.6cqw] leading-tight">
            <div>&gt; SCAN ZZ9</div>
            <div className="text-[#ffb000]">&gt; TOWEL: OK</div>
            <div>&gt; BABEL: ON</div>
          </div>
          <span className="text-[5.2cqw] text-[#4af626]/50">CMD_READY</span>
        </div>
      );

    case "hhg-keys":
      return wrap(
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#141715] p-[12%]">
          <div className="grid w-full grid-cols-3 gap-[6%]">
            {["ESC", "F1", "42", "↑", "↵", "→"].map((key) => (
              <div
                key={key}
                className="flex aspect-square items-center justify-center rounded border border-[#4af626]/35 bg-[#090d0a] font-ui-mono text-[6.5cqw] text-[#4af626] shadow-[0_2px_0_#1e3322]"
              >
                {key}
              </div>
            ))}
          </div>
        </div>
      );

    case "hhg-radar":
      return wrap(
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#071009] p-[10%]">
          <svg viewBox="0 0 100 100" className="h-[78%] w-[78%]" fill="none">
            <circle cx="50" cy="50" r="42" stroke="#4af626" strokeOpacity="0.35" />
            <circle cx="50" cy="50" r="26" stroke="#4af626" strokeOpacity="0.25" />
            <circle cx="50" cy="50" r="10" stroke="#4af626" strokeOpacity="0.45" />
            <line x1="50" y1="8" x2="50" y2="92" stroke="#4af626" strokeOpacity="0.2" />
            <line x1="8" y1="50" x2="92" y2="50" stroke="#4af626" strokeOpacity="0.2" />
            <circle cx="67" cy="34" r="3.5" fill="#ffb000" />
          </svg>
        </div>
      );

    case "hhg-entry42":
      return wrap(
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0e140f] p-[10%] text-[#ffb000]">
          <span className="font-ui-mono text-[5.8cqw] text-[#4af626]/70">
            ENTRY
          </span>
          <div className="font-ui-mono text-[28cqw] leading-none">42</div>
          <span className="font-ui-mono text-[5.2cqw] text-[#4af626]/60">
            ANSWER
          </span>
        </div>
      );

    case "hhg-reader":
      return wrap(
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#080f0a] p-[7%] font-ui-mono text-[#4af626]">
          <div className="flex justify-between gap-2 border-b border-[#4af626]/25 pb-[2%] text-[3cqw]">
            <span className="truncate">GUIDE://GALAXY/ENTRIES</span>
            <span className="shrink-0 text-[#ffb000]">98%</span>
          </div>
          <div className="text-[3.5cqw] leading-snug text-[#4af626]/85">
            TACTILE KEYBOARD COMMANDS &amp; RETRO-TERMINAL UI PROTOTYPE.
          </div>
          <div className="flex gap-[5%] text-[2.8cqw] text-[#4af626]/60">
            <span>[J/K] SCROLL</span>
            <span>[ENTER] OPEN</span>
            <span>[/] SEARCH</span>
          </div>
        </div>
      );

    /* -------------------- SELECTED BRAND & VISUALS -------------------- */
    case "arc-percy":
    default:
      return wrap(
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#1e1a18] p-[7%] text-[#fffddb]">
          <div className="flex justify-between font-ui-mono text-[3.2cqw] text-[#ff3831]">
            <span>ARCHIVE · 10+ CLIENTS</span>
            <span className="text-[#fffddb]/50">2020–2025</span>
          </div>
          <div className="font-display-serif text-[7.5cqw] uppercase leading-[1.08]">
            PERCY LONDON · YARIMI · URBAN YOUTH
          </div>
          <div className="font-ui-mono text-[2.9cqw] text-[#fffddb]/60">
            BRAND IDENTITIES, CAMPAIGN PHOTOGRAPHY &amp; OVERLAYS
          </div>
        </div>
      );
  }
};
