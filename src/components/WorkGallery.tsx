import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { PROJECTS, ProjectItem } from "@/data/projects";
import { ProjectTileVisual } from "@/components/ProjectTileVisual";

interface WorkGalleryProps {
  onOpenProject: (project: ProjectItem) => void;
  onHoverCard: (hovering: boolean) => void;
}

export const WorkGallery: React.FC<WorkGalleryProps> = ({
  onOpenProject,
  onHoverCard,
}) => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [activeIdx, setActiveIdx] = useState(0);

  // Convert vertical wheel into smooth horizontal scroll on desktop
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        el.scrollLeft += e.deltaY * 1.15;
      }
    };

    const onScroll = () => {
      const max = Math.max(1, el.scrollWidth - el.clientWidth);
      const p = Math.max(0, Math.min(1, el.scrollLeft / max));
      setProgress(p);
      setActiveIdx(Math.min(PROJECTS.length - 1, Math.round(p * (PROJECTS.length - 1))));
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="fixed inset-0 flex items-center bg-[#0b0b0b] select-none"
      aria-label="Project List Gallery"
    >
      {/* Horizontal Editorial Card Strip */}
      <div
        ref={scrollerRef}
        className="no-scrollbar flex h-full w-full items-center gap-[32px] overflow-x-auto px-[16px] md:gap-[48px] md:px-[14vw]"
      >
        {PROJECTS.map((project, idx) => (
          <article
            key={project.id}
            onMouseEnter={() => onHoverCard(true)}
            onMouseLeave={() => onHoverCard(false)}
            onClick={() => {
              onHoverCard(false);
              onOpenProject(project);
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onOpenProject(project);
              }
            }}
            className="group flex w-[84vw] shrink-0 cursor-pointer flex-col gap-[12px] md:w-[44vw]"
          >
            {/* Gallery Label Row (Title left, Type / Industry / Year right) */}
            <div className="flex items-baseline justify-between gap-[16px] text-[#ed1d30]">
              <span className="h3 transition-opacity group-hover:opacity-75">
                {String(idx + 1).padStart(2, "0")} — {project.title}
              </span>
              <span className="mono opacity-75">
                {project.type} · {project.year}
              </span>
            </div>

            {/* Primary Visual Frame */}
            <div
              className="relative aspect-[16/10] w-full overflow-hidden border border-[#ed1d30]/15 bg-[#121212] transition-transform duration-500 group-hover:scale-[1.012]"
              style={project.cover || project.coverVideo ? undefined : { background: project.coverBg }}
            >
              {project.coverVideo ? (
                <video
                  src={project.coverVideo}
                  poster={project.cover}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="h-full w-full object-cover"
                />
              ) : (
                project.cover && (
                  <img
                    src={project.cover}
                    alt={project.title}
                    draggable={false}
                    className="h-full w-full object-cover"
                  />
                )
              )}
            </div>

            {/* Compact 3-frame preview strip */}
            <div className="grid grid-cols-3 gap-[8px]">
              {project.frames.slice(1, 4).map((f) => (
                <div
                  key={f.id}
                  className="aspect-[4/3] overflow-hidden border border-[#ed1d30]/10 bg-[#121212]"
                >
                  <ProjectTileVisual frame={f} size="cluster" />
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>

      {/* Bottom-Center Synchronized Tick Ruler */}
      <div className="ruler" aria-hidden="true">
        <div
          className="relative flex h-full items-end gap-[10px] transition-transform duration-150"
          style={{
            transform: `translate3d(${(108 - progress * 220).toFixed(1)}px, 0, 0)`,
          }}
        >
          {PROJECTS.map((p, idx) => {
            const isCurrent = idx === activeIdx;
            return (
              <div key={p.id} className="flex items-end gap-[10px]">
                <div className="relative flex flex-col items-center">
                  <span
                    className={`mono mb-[6px] text-[9px] transition-opacity ${
                      isCurrent ? "opacity-100" : "opacity-45"
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  <span
                    className={`block w-[1px] bg-[#ed1d30] transition-all duration-300 ${
                      isCurrent ? "h-[16px] opacity-100" : "h-[8px] opacity-55"
                    }`}
                  />
                </div>
                {idx < PROJECTS.length - 1 &&
                  Array.from({ length: 4 }).map((_, t) => (
                    <span
                      key={t}
                      className="block h-[4px] w-[1px] bg-[#ed1d30] opacity-35"
                    />
                  ))}
              </div>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
};
