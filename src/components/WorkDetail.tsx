import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  INTERVIEW_BRIEF_DISCLAIMER,
  PROJECTS,
  ProjectItem,
  ProjectMediaFrame,
} from "@/data/projects";
import { CASE_STUDIES, CaseImage } from "@/data/caseStudies";
import { ProjectTileVisual } from "@/components/ProjectTileVisual";

interface WorkDetailProps {
  project: ProjectItem | null;
  onSelectProject: (project: ProjectItem) => void;
  onClose: () => void;
}

interface LightboxItem {
  src?: string;
  caption: string;
  kind?: "image" | "video" | "youtube";
  frame?: ProjectMediaFrame;
}

const SECTIONS = [
  { id: "snapshot", n: "01", label: "Hook & Snapshot" },
  { id: "context", n: "02", label: "Context & Problem" },
  { id: "research", n: "03", label: "Research & Discovery" },
  { id: "process", n: "04", label: "Process & Key Decisions" },
  { id: "solution", n: "05", label: "Final Solution" },
  { id: "impact", n: "06", label: "Impact & Reflection" },
] as const;

export const WorkDetail: React.FC<WorkDetailProps> = ({
  project,
  onSelectProject,
  onClose,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const pctTextRef = useRef<HTMLSpanElement>(null);
  const pctBarRef = useRef<HTMLDivElement>(null);
  const [lightbox, setLightbox] = useState<number | null>(null);

  const study = project ? CASE_STUDIES[project.id] : undefined;

  // Flat, render-ordered list of every viewable image (drives the fullscreen viewer)
  const items: LightboxItem[] = useMemo(() => {
    if (!project) return [];
    if (!study) {
      return project.frames.map((f) => ({
        src: f.imageSrc,
        caption: f.caption,
        frame: f,
      }));
    }
    const list: CaseImage[] = [
      ...study.snapshot.hero,
      ...(study.context.before ?? []),
      ...(study.research?.visuals ?? []),
      ...(study.process.visuals ?? []),
      ...(study.solution.before ? [study.solution.before] : []),
      ...(study.solution.after ? [study.solution.after] : []),
      ...study.solution.visuals,
    ];
    return list
      .filter((i) => i.kind !== "youtube")
      .map((i) => ({ src: i.src, caption: i.caption, kind: i.kind }));
  }, [project, study]);

  const indexOf = (img: CaseImage) =>
    items.findIndex((i) => i.src === img.src && i.caption === img.caption);

  useEffect(() => {
    setLightbox(null);
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: 0 });
    }
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [project, onClose]);

  // Lightbox keyboard controls (capture so Escape closes the viewer before the case study)
  useEffect(() => {
    if (lightbox === null || items.length === 0) return;
    const total = items.length;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopImmediatePropagation();
        setLightbox(null);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setLightbox((i) => (i === null ? i : (i + 1) % total));
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setLightbox((i) => (i === null ? i : (i - 1 + total) % total));
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [lightbox, items.length]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    const p = Math.max(0, Math.min(1, el.scrollTop / max));
    // Update the DOM directly so scrolling never re-renders (and remounts) the page content
    if (pctTextRef.current) pctTextRef.current.textContent = `${String(Math.round(p * 100)).padStart(2, "0")}%`;
    if (pctBarRef.current) pctBarRef.current.style.transform = `scaleX(${p})`;
  };

  const jumpTo = (id: string) => {
    const el = scrollRef.current?.querySelector<HTMLElement>(`#cs-${id}`);
    if (el && scrollRef.current) {
      scrollRef.current.scrollTo({ top: el.offsetTop - 110, behavior: "smooth" });
    }
  };

  const nextProject = project
    ? PROJECTS[(PROJECTS.findIndex((p) => p.id === project.id) + 1) % PROJECTS.length]
    : null;

  /** Clickable image/video tile (or embedded YouTube player). */
  const Img: React.FC<{
    image: CaseImage;
    label?: string;
    ratio?: string;
    spanFull?: boolean;
    fit?: "cover" | "contain";
  }> = ({
    image,
    label,
    ratio = "aspect-[16/10]",
    spanFull = false,
    fit = "cover",
  }) => {
    if (image.kind === "youtube") {
      return (
        <figure className="min-w-0 space-y-[8px] sm:col-span-2">
          <div className="relative aspect-video w-full overflow-hidden border border-white/15 bg-[#121212]">
            <iframe
              src={image.src}
              title={image.caption}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="h-full w-full border-0"
            />
          </div>
          <figcaption className="mono whitespace-normal leading-[1.45] text-[#a8a7a1]">
            {image.caption}
          </figcaption>
        </figure>
      );
    }

    return (
      <figure className={`min-w-0 space-y-[8px] ${spanFull ? "sm:col-span-2" : ""}`}>
        <div
          role="button"
          tabIndex={0}
          aria-label={`View fullscreen: ${image.caption}`}
          onClick={() => setLightbox(indexOf(image))}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setLightbox(indexOf(image));
            }
          }}
          className={`relative w-full cursor-zoom-in overflow-hidden border border-white/15 bg-[#121212] transition-opacity hover:opacity-90 ${ratio}`}
        >
          {image.kind === "video" ? (
            <video
              src={image.src}
              autoPlay
              loop
              muted
              playsInline
              className="h-full w-full object-contain"
            />
          ) : (
            <img
              src={image.src}
              alt={image.caption}
              loading="lazy"
              draggable={false}
              className={`h-full w-full ${fit === "contain" ? "object-contain" : "object-cover object-top"}`}
            />
          )}
          {(label || image.kind === "video") && (
            <span className="mono absolute left-[10px] top-[10px] rounded-[2px] border border-white/15 bg-[#0b0b0b]/90 px-[8px] py-[4px] text-[#ebeae6]">
              {label ?? image.badge ?? "MOTION · AE"}
            </span>
          )}
        </div>
        <figcaption className="mono whitespace-normal leading-[1.45] text-[#a8a7a1]">
          {image.caption}
        </figcaption>
      </figure>
    );
  };

  /** Section wrapper: sticky number + label on the left, content on the right. */
  const Section: React.FC<{
    id: (typeof SECTIONS)[number]["id"];
    children: React.ReactNode;
  }> = ({ id, children }) => {
    const meta = SECTIONS.find((s) => s.id === id)!;
    return (
      <section
        id={`cs-${id}`}
        className="grid grid-cols-1 gap-[20px] border-t border-white/15 pt-[20px] pb-[72px] md:grid-cols-12 md:gap-[24px]"
      >
        <div className="md:col-span-3">
          <div className="md:sticky md:top-[96px]">
            <span className="mono text-[#a8a7a1]">{meta.n}</span>
            <h2 className="h3 mt-[8px] whitespace-normal text-[#ed1d30]">{meta.label}</h2>
          </div>
        </div>
        <div className="space-y-[40px] md:col-span-9">{children}</div>
      </section>
    );
  };

  const Metrics: React.FC<{ metrics: { value: string; label: string }[] }> = ({
    metrics,
  }) => (
    <div className="grid grid-cols-1 gap-[24px] sm:grid-cols-3">
      {metrics.map((m) => (
        <div key={m.label + m.value} className="border-t border-white/15 pt-[14px]">
          <div
            className="font-bold uppercase leading-[0.95] tracking-[-0.04em] text-[#ed1d30]"
            style={{ fontSize: "clamp(42px, calc(58 * var(--px)), 68px)" }}
          >
            {m.value}
          </div>
          <p className="mt-[12px] font-sans text-[14px] leading-[1.55] text-[#ebeae6]/90">
            {m.label}
          </p>
        </div>
      ))}
    </div>
  );

  const Para: React.FC<{ label: string; children: React.ReactNode }> = ({
    label,
    children,
  }) => (
    <div className="max-w-[680px]">
      <div className="mono mb-[10px] text-[#ed1d30]">{label}</div>
      <p className="work-body">{children}</p>
    </div>
  );

  const body = () => {
    if (!project) return null;

    /* ------------ Structured 6-part case study ------------ */
    if (study) {
      const { snapshot, context, research, process, solution, impact } = study;
      const spec: [string, string][] = [
        ["Role", snapshot.role],
        ["Timeline", snapshot.timeline],
        ["Platform", snapshot.platform],
        ["Team", snapshot.team],
        ["Type", project.type],
        ["Industry", project.industry],
      ];
      return (
        <>
          {/* 01 Hook & Snapshot */}
          <Section id="snapshot">
            <p className="work-hook max-w-[780px]">
              {snapshot.oneLiner}
            </p>
            {snapshot.hero.map((h) => (
              <Img key={h.src} image={h} spanFull fit="cover" />
            ))}
            <Metrics metrics={snapshot.results} />
            <div className="border-t border-white/15">
              {spec.map(([k, v], i) => (
                <div
                  key={k}
                  className="flex items-start justify-between gap-[24px] border-b border-white/15 py-[12px]"
                >
                  <div className="flex shrink-0 items-baseline gap-[16px]">
                    <span className="mono text-[#a8a7a1]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="mono text-[#ed1d30]">{k}</span>
                  </div>
                  <span className="font-sans text-[14px] font-medium text-right leading-[1.45] text-[#ebeae6]">
                    {v}
                  </span>
                </div>
              ))}
            </div>
          </Section>

          {/* 02 Context & Problem */}
          <Section id="context">
            <Para label="Why it mattered">{context.why}</Para>
            <Para label="The problem">{context.problem}</Para>
            {context.constraints && (
              <div className="max-w-[680px]">
                <div className="mono mb-[10px] text-[#ed1d30]">Constraints</div>
                <ul className="border-t border-white/15">
                  {context.constraints.map((c) => (
                    <li
                      key={c}
                      className="border-b border-white/15 py-[11px] font-sans text-[15px] leading-[1.6] text-[#ebeae6]/90"
                    >
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {context.before && (
              <div className="grid grid-cols-1 gap-[16px] sm:grid-cols-2">
                {context.before.map((b, idx) => (
                  <Img
                    key={b.src}
                    image={b}
                    label="Before"
                    spanFull={context.before!.length % 2 === 1 && idx === 0}
                  />
                ))}
              </div>
            )}
          </Section>

          {/* 03 Research & Discovery */}
          {research && (
            <Section id="research">
              {research.intro && (
                <p className="work-overview max-w-[720px]">
                  {research.intro}
                </p>
              )}
              <div className="grid grid-cols-1 gap-[24px] sm:grid-cols-2">
                {research.insights.map((ins, i) => (
                  <div
                    key={ins.title}
                    className={`border-t border-white/15 pt-[14px] ${
                      research.insights.length % 2 === 1 && i === research.insights.length - 1
                        ? "sm:col-span-2"
                        : ""
                    }`}
                  >
                    <span className="mono text-[#a8a7a1]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3 className="h3 mt-[8px] whitespace-normal leading-[1.32] text-[#ed1d30]">
                      {ins.title}
                    </h3>
                    <p className="work-body mt-[10px] text-[#ebeae6]/90">
                      {ins.body}
                    </p>
                  </div>
                ))}
              </div>
              {research.visuals && (
                <div className="grid grid-cols-1 gap-[16px] sm:grid-cols-2">
                  {research.visuals.map((v, idx) => (
                    <Img
                      key={v.src}
                      image={v}
                      fit="contain"
                      spanFull={research.visuals!.length % 2 === 1 && idx === 0}
                    />
                  ))}
                </div>
              )}
            </Section>
          )}

          {/* 04 Process & Key Decisions */}
          <Section id="process">
            <div className="border-t border-white/15">
              {process.decisions.map((d, i) => (
                <div key={d.title} className="border-b border-white/15 py-[20px]">
                  <div className="flex items-baseline gap-[16px]">
                    <span className="mono text-[#a8a7a1]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3 className="h3 whitespace-normal leading-[1.32] text-[#ed1d30]">
                      {d.title}
                    </h3>
                  </div>
                  <div className="mt-[14px] grid gap-[10px] pl-[32px] font-sans text-[15px] leading-[1.6] md:grid-cols-[110px_1fr]">
                    <span className="mono pt-[3px] text-[#a8a7a1]">Chose</span>
                    <span className="text-[#ebeae6]">{d.chose}</span>
                    <span className="mono pt-[3px] text-[#a8a7a1]">Because</span>
                    <span className="text-[#ebeae6]/85">{d.because}</span>
                    {d.tradeoff && (
                      <>
                        <span className="mono pt-[3px] text-[#a8a7a1]">Trade-off</span>
                        <span className="text-[#ebeae6]/80">{d.tradeoff}</span>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Technical Architecture Diagram: Stripe -> WordPress Member ID Sync (Anubis Fitness) */}
            {project.id === "anubis-fitness" && (
              <div className="border border-white/15 bg-[#111111] p-[20px] md:p-[24px]">
                <div className="mono mb-[16px] text-[#ed1d30]">
                  Engineering Fix — Stripe to WordPress Member ID Mapping
                </div>
                <div className="grid grid-cols-1 gap-[16px] md:grid-cols-2">
                  <div className="border border-white/10 bg-[#0b0b0b] p-[16px]">
                    <div className="mono mb-[10px] text-[#a8a7a1]">Before (Broken Sync)</div>
                    <div className="flex flex-wrap items-center gap-[8px] font-mono text-[12px] text-[#ebeae6]">
                      <span className="rounded-[2px] border border-white/20 px-[8px] py-[4px]">Stripe Paid</span>
                      <span className="text-[#a8a7a1]">→</span>
                      <span className="rounded-[2px] border border-[#ed1d30]/60 bg-[#ed1d30]/15 px-[8px] py-[4px] text-[#ed1d30]">member_id dropped</span>
                      <span className="text-[#a8a7a1]">→</span>
                      <span className="rounded-[2px] border border-white/20 px-[8px] py-[4px] text-[#a8a7a1]">WP: Inactive</span>
                    </div>
                    <p className="mt-[12px] font-sans text-[13px] leading-[1.55] text-[#a8a7a1]">
                      Members paid in Stripe, but the generated account Member ID wasn&apos;t carried into WordPress — leaving paid members listed as inactive.
                    </p>
                  </div>
                  <div className="border border-white/15 bg-[#0b0b0b] p-[16px]">
                    <div className="mono mb-[10px] text-[#ed1d30]">After (Mapped Sync)</div>
                    <div className="flex flex-wrap items-center gap-[8px] font-mono text-[12px] text-[#ebeae6]">
                      <span className="rounded-[2px] border border-white/20 px-[8px] py-[4px]">Stripe Paid</span>
                      <span className="text-[#a8a7a1]">→</span>
                      <span className="rounded-[2px] border border-emerald-400/50 bg-emerald-500/15 px-[8px] py-[4px] text-emerald-300">member_id mapped</span>
                      <span className="text-[#a8a7a1]">→</span>
                      <span className="rounded-[2px] border border-emerald-400/50 bg-emerald-500/15 px-[8px] py-[4px] text-emerald-300">WP: Active</span>
                    </div>
                    <p className="mt-[12px] font-sans text-[13px] leading-[1.55] text-[#ebeae6]/90">
                      Traced Stripe payloads against WordPress member records and restored Member ID mapping so renewals and new sign-ups activate automatically.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {process.visuals && (
              <div className="grid grid-cols-1 gap-[16px] sm:grid-cols-2">
                {process.visuals.map((v, idx) => (
                  <Img
                    key={v.src}
                    image={v}
                    ratio="aspect-[4/3]"
                    fit="contain"
                    spanFull={process.visuals!.length % 2 === 1 && idx === process.visuals!.length - 1}
                  />
                ))}
              </div>
            )}
          </Section>

          {/* 05 Final Solution */}
          <Section id="solution">
            {solution.before && solution.after && (
              <div className="grid grid-cols-1 gap-[16px] sm:grid-cols-2">
                <Img image={solution.before} label="Before" fit="cover" />
                <Img image={solution.after} label="After" fit="cover" />
              </div>
            )}
            <div className="border-t border-white/15">
              {solution.choices.map((c, i) => (
                <div
                  key={c.choice}
                  className="grid gap-[10px] border-b border-white/15 py-[16px] md:grid-cols-[1fr_1fr] md:gap-[24px]"
                >
                  <div className="flex items-baseline gap-[16px]">
                    <span className="mono text-[#a8a7a1]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="h3 whitespace-normal leading-[1.32] text-[#ed1d30]">
                      {c.choice}
                    </span>
                  </div>
                  <p className="work-body text-[#ebeae6]/90">
                    <span className="mono mr-[10px] text-[#a8a7a1]">Solves</span>
                    {c.solves}
                  </p>
                </div>
              ))}
            </div>

            {/* WCAG AA/AAA Contrast Proof for THIS IS MIGRAINE. */}
            {project.id === "this-is-migraine" && (
              <div className="border border-white/15 bg-[#111111] p-[20px]">
                <div className="mono mb-[14px] text-[#ed1d30]">
                  Accessibility Verification — WCAG Contrast Ratios (Low-Glare Palette)
                </div>
                <div className="grid grid-cols-1 gap-[12px] sm:grid-cols-3">
                  {[
                    { bg: "#0B1A33", fg: "#FFFFFF", name: "Deep Navy", ratio: "17.2:1 · AAA" },
                    { bg: "#1B365D", fg: "#FFFFFF", name: "Clinical Navy", ratio: "11.8:1 · AAA" },
                    { bg: "#2C5282", fg: "#FFFFFF", name: "Calm Blue", ratio: "7.9:1 · AAA" },
                  ].map((s) => (
                    <div
                      key={s.name}
                      className="flex flex-col justify-between border border-white/15 p-[14px]"
                      style={{ backgroundColor: s.bg, color: s.fg }}
                    >
                      <span className="font-sans text-[14px] font-semibold">{s.name} ({s.bg})</span>
                      <span className="mt-[10px] font-mono text-[12px] opacity-90">
                        White text · {s.ratio}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-[16px] sm:grid-cols-2">
              {solution.visuals.map((v, idx) => {
                const isFullMedia = v.kind === "youtube" || v.kind === "video";
                const regularImgs = solution.visuals.filter(
                  (item) => item.kind !== "youtube" && item.kind !== "video"
                );
                const isOrphan =
                  !isFullMedia &&
                  regularImgs.length % 2 === 1 &&
                  v === regularImgs[regularImgs.length - 1];
                return (
                  <Img
                    key={v.src + idx}
                    image={v}
                    spanFull={isFullMedia || isOrphan}
                    fit="cover"
                  />
                );
              })}
            </div>
          </Section>

          {/* 06 Impact & Reflection */}
          <Section id="impact">
            <Metrics metrics={impact.metrics} />
            {impact.qualitative && (
              <div className="max-w-[680px]">
                <div className="mono mb-[10px] text-[#ed1d30]">Key takeaways &amp; outcomes</div>
                <ul className="border-t border-white/15">
                  {impact.qualitative.map((q) => (
                    <li
                      key={q}
                      className="border-b border-white/15 py-[11px] font-sans text-[15px] leading-[1.6] text-[#ebeae6]/90"
                    >
                      {q}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {impact.next && (
              <div className="max-w-[680px]">
                <div className="mono mb-[10px] text-[#ed1d30]">
                  What I&apos;d do next
                </div>
                <ul className="border-t border-white/15">
                  {impact.next.map((n) => (
                    <li
                      key={n}
                      className="border-b border-white/15 py-[11px] font-sans text-[15px] leading-[1.6] text-[#ebeae6]/90"
                    >
                      {n}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {impact.honest && (
              <p className="max-w-[680px] border-t border-white/10 pt-[14px] font-sans text-[13px] leading-[1.6] text-[#a8a7a1]">
                {impact.honest}
              </p>
            )}
            {nextProject && (
              <button
                type="button"
                onClick={() => onSelectProject(nextProject)}
                className="group flex w-full items-center justify-between border-y border-white/15 py-[18px] text-left transition-opacity hover:opacity-75"
              >
                <div className="flex items-baseline gap-[20px]">
                  <span className="mono text-[#a8a7a1]">NEXT</span>
                  <span className="h3 text-[#ebeae6] group-hover:text-[#ed1d30]">{nextProject.title}</span>
                </div>
                <span className="h3 text-[#ed1d30]">↗</span>
              </button>
            )}
          </Section>
        </>
      );
    }

    /* ------------ Fallback: archive / gallery projects ------------ */
    return (
      <div className="flex flex-col gap-[32px] md:flex-row md:items-start md:gap-[24px]">
        <div className="grid w-full grid-cols-1 gap-[16px] sm:grid-cols-2 md:w-[68%]">
          {project.frames.map((frame, idx) => (
            <figure key={frame.id} className="min-w-0 space-y-[8px]">
              <div
                role="button"
                tabIndex={0}
                aria-label={`View fullscreen: ${frame.caption}`}
                onClick={() => setLightbox(idx)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setLightbox(idx);
                  }
                }}
                className="aspect-[16/10] w-full cursor-zoom-in overflow-hidden border border-white/15 bg-[#121212] transition-opacity hover:opacity-90"
              >
                {frame.imageSrc ? (
                  <img
                    src={frame.imageSrc}
                    alt={frame.caption}
                    loading="lazy"
                    draggable={false}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <ProjectTileVisual frame={frame} size="gallery" />
                )}
              </div>
              <figcaption className="mono whitespace-normal leading-[1.45] text-[#a8a7a1]">
                {String(idx + 1).padStart(2, "0")} / {frame.caption}
              </figcaption>
            </figure>
          ))}
        </div>
        <aside className="w-full md:sticky md:top-[84px] md:w-[32%] md:pl-[12px]">
          <div className="border-t border-[#ed1d30]/25 pt-[14px]">
            <div className="mono mb-[14px] text-[#ed1d30]">Overview</div>
            <p className="work-body">{project.summary}</p>
          </div>
          <div className="mt-[32px] border-t border-white/15">
            {[
              ["Type", project.type],
              ["Industry", project.industry],
              ["Year", project.year],
              ["Services", project.services.join(" / ")],
            ].map(([k, v]) => (
              <div
                key={k}
                className="flex items-start justify-between gap-[24px] border-b border-white/15 py-[12px]"
              >
                <span className="mono text-[#a8a7a1]">{k}</span>
                <span className="font-sans text-[14px] font-medium text-right leading-[1.4] text-[#ebeae6]">
                  {v}
                </span>
              </div>
            ))}
          </div>
        </aside>
      </div>
    );
  };

  const current = lightbox !== null ? items[lightbox] : null;

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="work-strip"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-30"
          style={{
            height: "calc(54 * var(--px))",
            background:
              "linear-gradient(180deg, #0b0b0b 0%, #0b0b0b 62%, rgba(11,11,11,0) 100%)",
          }}
        />
      )}
      {project && (
        <motion.div
          key="work-detail"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-20 bg-[#0b0b0b]"
        >
          <div
            ref={scrollRef}
            onScroll={handleScroll}
            className="no-scrollbar h-full w-full overflow-y-auto px-[16px] pt-[120px] pb-[96px] md:pt-[150px] md:pb-[72px]"
          >
            <motion.h1
              key={`title-${project.id}`}
              initial={{ y: 28, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="work-title mb-[28px] md:mb-[44px]"
            >
              {project.title}
            </motion.h1>

            {/* Section index (structured case studies only) */}
            {study && (
              <nav
                aria-label="Case study sections"
                className="mb-[40px] flex flex-wrap gap-[4px]"
              >
                {SECTIONS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => jumpTo(s.id)}
                    className="pill"
                  >
                    {s.n} {s.label}
                  </button>
                ))}
              </nav>
            )}

            {body()}

            {/* Scroll progress */}
            <div className="mt-[32px] hidden md:block">
              <div className="mb-[8px] flex items-center justify-between">
                <span className="mono text-[#ed1d30]/60">Progress</span>
                <span ref={pctTextRef} className="mono tabular-nums text-[#ed1d30]">
                  00%
                </span>
              </div>
              <div className="h-[1px] w-full bg-[#ed1d30]/20">
                <div
                  ref={pctBarRef}
                  className="h-full origin-left bg-[#ed1d30]"
                  style={{ transform: "scaleX(0)" }}
                />
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {project && current && (
        <motion.div
          key="lightbox"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[70] flex flex-col bg-[#0b0b0b]/95 backdrop-blur-sm"
          onClick={() => setLightbox(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen image viewer"
        >
          <div className="flex items-center justify-between px-[16px] pt-[16px] text-[#ed1d30]">
            <span className="h3">{project.title}</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightbox(null);
              }}
              className="h3 cursor-pointer uppercase transition-opacity hover:opacity-70"
            >
              Close [×]
            </button>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center px-[16px] py-[24px] md:px-[72px]">
            <button
              type="button"
              aria-label="Previous image"
              onClick={(e) => {
                e.stopPropagation();
                setLightbox((lightbox! - 1 + items.length) % items.length);
              }}
              className="h3 absolute left-[16px] top-1/2 z-10 -translate-y-1/2 cursor-pointer text-[#ed1d30] transition-opacity hover:opacity-60"
            >
              ←
            </button>

            <div
              key={`${lightbox}`}
              className="flex h-full w-full items-center justify-center"
            >
              {current.src ? (
                current.kind === "video" ? (
                  <video
                    src={current.src}
                    autoPlay
                    loop
                    muted
                    controls
                    playsInline
                    onClick={(e) => e.stopPropagation()}
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <img
                    src={current.src}
                    alt={current.caption}
                    draggable={false}
                    onClick={(e) => e.stopPropagation()}
                    className="max-h-full max-w-full object-contain"
                  />
                )
              ) : current.frame ? (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="aspect-[16/10] max-h-full w-full max-w-[min(100%,calc((100vh-160px)*1.6))] overflow-hidden border border-[#ed1d30]/15"
                >
                  <ProjectTileVisual frame={current.frame} size="gallery" />
                </div>
              ) : null}
            </div>

            <button
              type="button"
              aria-label="Next image"
              onClick={(e) => {
                e.stopPropagation();
                setLightbox((lightbox! + 1) % items.length);
              }}
              className="h3 absolute right-[16px] top-1/2 z-10 -translate-y-1/2 cursor-pointer text-[#ed1d30] transition-opacity hover:opacity-60"
            >
              →
            </button>
          </div>

          <div className="flex items-center justify-between px-[16px] pb-[16px] text-[#ed1d30]">
            <span className="mono min-w-0 whitespace-normal leading-[1.4]">
              {String(lightbox! + 1).padStart(2, "0")} /{" "}
              {String(items.length).padStart(2, "0")} — {current.caption}
            </span>
            <span className="mono opacity-60">ESC to close · ← → to browse</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
