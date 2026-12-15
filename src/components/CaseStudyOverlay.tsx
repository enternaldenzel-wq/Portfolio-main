import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  INTERVIEW_BRIEF_DISCLAIMER,
  PROJECTS,
  ProjectItem,
  ProjectType,
} from "@/data/projects";
import { ProjectTileVisual } from "@/components/ProjectTileVisual";
import { useIsDesktop } from "@/hooks/use-is-desktop";

interface CaseStudyOverlayProps {
  project: ProjectItem | null;
  openIndexInitially?: boolean;
  onSelectProject: (project: ProjectItem) => void;
  onClose: () => void;
}

const GROUPS: ProjectType[] = ["CLIENT", "INTERVIEW BRIEF", "MSC PROJECT", "ARCHIVE"];

export const CaseStudyOverlay: React.FC<CaseStudyOverlayProps> = ({
  project,
  openIndexInitially = false,
  onSelectProject,
  onClose,
}) => {
  const isDesktop = useIsDesktop();
  const [dropdownOpen, setDropdownOpen] = useState(openIndexInitially);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDropdownOpen(openIndexInitially);
  }, [openIndexInitially]);

  useEffect(() => {
    if (project && scrollRef.current) {
      scrollRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [project?.id]);

  // Close on Escape
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (dropdownOpen) setDropdownOpen(false);
        else onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [project, dropdownOpen, onClose]);

  const isInterview = project?.type === "INTERVIEW BRIEF";

  return (
    <AnimatePresence>
      {project && (
        <motion.section
          key="case-study-overlay"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className={`fixed inset-x-0 bottom-0 z-40 flex flex-col bg-[#181616] ${
            isDesktop ? "top-[18rem]" : "top-[9rem]"
          }`}
          aria-label={`Case study: ${project.title}`}
        >
          {/* Sticky Top Bar: Projects Dropdown + Red Close Button */}
          <div className="relative z-20 flex h-[6.2rem] shrink-0 items-center justify-between border-b border-[#46443d] bg-[#181616] px-[2rem] md:px-[4rem]">
            <div className="relative">
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                className="flex items-center gap-[1rem] rounded-[0.6rem] border border-[#fffddb26] bg-[#181616] px-[1.6rem] py-[0.8rem] font-ui-mono text-[1.4rem] text-[#fffddb] transition-colors hover:border-[#fffddb80]"
              >
                <span>PROJECTS</span>
                <span className="text-[1.1rem] text-[#fffddb80]">
                  {dropdownOpen ? "▲" : "▼"}
                </span>
              </button>

              {/* Grouped Projects Dropdown */}
              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="studio-scroll absolute left-0 top-[calc(100%+0.8rem)] z-30 max-h-[60vh] w-[34rem] max-w-[85vw] overflow-y-auto rounded-[0.8rem] border border-[#46443d] bg-[#181616] p-[1.6rem] shadow-2xl"
                  >
                    {GROUPS.map((group, gIdx) => {
                      const items = PROJECTS.filter((p) => p.type === group);
                      if (items.length === 0) return null;
                      return (
                        <div
                          key={group}
                          className={
                            gIdx > 0
                              ? "mt-[1.6rem] border-t border-[#46443d] pt-[1.4rem]"
                              : ""
                          }
                        >
                          <div className="mb-[0.8rem] font-ui-mono text-[1.1rem] tracking-[0.08em] text-[#ff3831]">
                            {group}
                          </div>
                          <ul className="space-y-[0.4rem]">
                            {items.map((item) => {
                              const active = item.id === project.id;
                              return (
                                <li key={item.id}>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onSelectProject(item);
                                      setDropdownOpen(false);
                                    }}
                                    className={`flex w-full items-center justify-between gap-[1rem] rounded-[0.5rem] px-[1rem] py-[0.8rem] text-left transition-colors ${
                                      active
                                        ? "bg-[#fffddb]/10 text-[#fffddb]"
                                        : "text-[#fffddb80] hover:bg-[#fffddb]/[0.05] hover:text-[#fffddb]"
                                    }`}
                                  >
                                    <span className="font-body-sans text-[1.5rem] leading-[1.3]">
                                      {item.title}
                                    </span>
                                    <span className="shrink-0 font-ui-mono text-[1rem] text-[#fffddb80]">
                                      {item.industry}
                                    </span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="hidden items-center gap-[1rem] font-ui-mono text-[1.2rem] text-[#fffddb80] md:flex">
              <span>{project.year}</span>
              <span className="text-[#46443d]">/</span>
              <span>{project.industry}</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-[0.6rem] bg-[#ff3831] px-[1.8rem] py-[0.8rem] font-ui-mono text-[1.4rem] text-[#fffddb] transition-all hover:brightness-110 active:scale-95"
            >
              CLOSE
            </button>
          </div>

          {/* Scrollable Case Study Content */}
          <div
            ref={scrollRef}
            className="studio-scroll flex-1 overflow-y-auto px-[2rem] py-[4.5rem] md:px-[6rem] md:py-[6rem]"
          >
            <div className="mx-auto max-w-[118rem]">
              {/* Header Metadata Row */}
              <div className="mb-[2rem] flex flex-wrap items-center gap-[1.2rem]">
                {isInterview ? (
                  <span className="rounded-full border border-[#fffddb26] px-[1.2rem] py-[0.35rem] font-ui-mono text-[1.2rem] tracking-[0.06em] text-[#fffddb80]">
                    {project.type}
                  </span>
                ) : (
                  <span className="rounded-full bg-[#ff3831]/15 px-[1.2rem] py-[0.35rem] font-ui-mono text-[1.2rem] tracking-[0.06em] text-[#ff3831]">
                    {project.type}
                  </span>
                )}
                <span className="font-ui-mono text-[1.3rem] text-[#fffddb80]">
                  {project.industry}
                </span>
                <span className="font-ui-mono text-[1.3rem] text-[#46443d]">
                  ·
                </span>
                <span className="font-ui-mono text-[1.3rem] text-[#fffddb80]">
                  {project.year}
                </span>
              </div>

              {/* Large Serif Uppercase Project Title */}
              <h1 className="font-display-serif text-[4rem] uppercase leading-[1.15] text-[#fffddb] md:text-[6.8rem]">
                {project.title}
              </h1>

              {/* Summary Paragraph (max-w 57.5rem) */}
              <p className="mt-[2.4rem] max-w-[57.5rem] font-body-sans text-[1.8rem] leading-[1.5] text-[#fffddb]">
                {project.summary}
              </p>

              {/* Mandatory Interview Brief Transparency Disclaimer */}
              {isInterview && (
                <p className="mt-[1.6rem] max-w-[57.5rem] font-ui-mono text-[1.2rem] leading-[1.6] tracking-[0.04em] text-[#fffddb80]">
                  {INTERVIEW_BRIEF_DISCLAIMER}
                </p>
              )}

              {/* Optional Impact Highlight Quote in Serif with #ff3831 Accent Rule */}
              {project.impact && (
                <blockquote className="mt-[3.2rem] max-w-[68rem] border-l-[3px] border-[#ff3831] pl-[2.4rem] py-[0.4rem]">
                  <p className="font-display-serif text-[2.4rem] leading-[1.3] text-[#fffddb] md:text-[3rem]">
                    “{project.impact}”
                  </p>
                </blockquote>
              )}

              {/* Service Tags in Roboto Mono */}
              <div className="mt-[3.2rem] flex flex-wrap gap-[0.9rem] border-b border-[#46443d] pb-[4rem]">
                {project.services.map((service) => (
                  <span
                    key={service}
                    className="rounded-[0.4rem] border border-[#fffddb26] bg-[#fffddb]/[0.03] px-[1.2rem] py-[0.55rem] font-ui-mono text-[1.25rem] tracking-[0.04em] text-[#fffddb80]"
                  >
                    {service}
                  </span>
                ))}
              </div>

              {/* Spacious Vertical Gallery (6 media frames) */}
              <div className="mt-[5rem] space-y-[5rem]">
                {project.frames.map((frame, idx) => (
                  <figure key={frame.id} className="space-y-[1.4rem]">
                    <div
                      className={`w-full overflow-hidden rounded-[0.8rem] border border-[#46443d] bg-[#121010] ${
                        frame.aspect === "wide"
                          ? "aspect-[16/9]"
                          : "mx-auto max-w-[72rem] aspect-square"
                      }`}
                    >
                      <ProjectTileVisual frame={frame} size="gallery" />
                    </div>
                    <figcaption className="flex items-center justify-between gap-[2rem] font-ui-mono text-[1.25rem] text-[#fffddb80]">
                      <span>
                        {String(idx + 1).padStart(2, "0")} / {frame.caption}
                      </span>
                      <span className="shrink-0 text-[#46443d]">
                        {project.title}
                      </span>
                    </figcaption>
                  </figure>
                ))}
              </div>

              {/* Footer Next Project Action */}
              <div className="mt-[7rem] flex items-center justify-between border-t border-[#46443d] pt-[3.5rem] pb-[4rem]">
                <button
                  type="button"
                  onClick={onClose}
                  className="font-ui-mono text-[1.4rem] text-[#fffddb80] transition-colors hover:text-[#fffddb]"
                >
                  ← BACK TO CANVAS
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const currentIdx = PROJECTS.findIndex(
                      (p) => p.id === project.id
                    );
                    const next = PROJECTS[(currentIdx + 1) % PROJECTS.length];
                    onSelectProject(next);
                  }}
                  className="font-display-serif text-[2.2rem] text-[#fffddb] transition-colors hover:text-[#ff3831]"
                >
                  Next Project →
                </button>
              </div>
            </div>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
};
