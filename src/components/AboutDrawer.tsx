import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useIsDesktop } from "@/hooks/use-is-desktop";

interface AboutDrawerProps {
  open: boolean;
  onClose: () => void;
}

const CAPABILITIES = [
  {
    category: "DESIGN",
    items: [
      "UI/UX Design",
      "Design Systems",
      "Wireframing & Prototyping",
      "Brand Identity",
      "Digital Illustration",
      "Responsive Web Design",
    ],
  },
  {
    category: "ENGINEERING",
    items: [
      "React & Next.js",
      "Tailwind CSS",
      "HTML / CSS / JavaScript",
      "WordPress",
      "Framer",
      "Stripe Workflows",
      "Shopify",
    ],
  },
  {
    category: "TOOLS & MOTION",
    items: [
      "Figma",
      "Adobe Photoshop / Illustrator / InDesign",
      "After Effects & Premiere Pro",
    ],
  },
];

export const AboutDrawer: React.FC<AboutDrawerProps> = ({ open, onClose }) => {
  const isDesktop = useIsDesktop();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Click-outside backdrop */}
          <motion.div
            key="about-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className={`fixed inset-x-0 bottom-0 z-[34] bg-black/55 backdrop-blur-[2px] ${
              isDesktop ? "top-[18rem]" : "top-[9rem]"
            }`}
          />

          {/* Slide-over panel from left (36.364% desktop, 100% mobile) */}
          <motion.aside
            key="about-panel"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className={`studio-scroll fixed left-0 bottom-0 z-[35] overflow-y-auto bg-[#181616] ${
              isDesktop
                ? "top-[18rem] w-[36.364%] border-r border-[#46443d]"
                : "top-[9rem] w-full"
            }`}
            aria-label="About Denzel Nwankwo"
          >
            <div className="p-[2.6rem] md:p-[4rem]">
              <div className="font-ui-mono text-[1.2rem] tracking-[0.08em] text-[#ff3831]">
                LONDON, UK · UI/UX &amp; CODE
              </div>

              <h2 className="mt-[1.2rem] font-display-serif text-[3.8rem] uppercase leading-[1.15] text-[#fffddb] md:text-[4.6rem]">
                Denzel Nwankwo
              </h2>

              <p className="mt-[2rem] font-body-sans text-[1.8rem] leading-[1.45] text-[#fffddb]">
                London-based UI/UX Designer &amp; Engineer bridging brand
                identity, responsive web systems, and front-end code. Currently
                designing and building at Anubis Fitness; previously contracted
                at Saddington Baynes (Alongside Global).
              </p>

              {/* Direct CV download link */}
              <div className="mt-[2.4rem] flex flex-wrap items-center gap-[1.6rem]">
                <a
                  href="/Denzel_Nwankwo_Digital_Designer_CV.pdf"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-[0.8rem] rounded-[0.6rem] border border-[#fffddb26] px-[1.4rem] py-[0.8rem] font-ui-mono text-[1.3rem] text-[#fffddb] transition-colors hover:border-[#ff3831] hover:text-[#ff3831]"
                >
                  DOWNLOAD CV (PDF) ↗
                </a>
                <span className="font-ui-mono text-[1.2rem] text-[#fffddb80]">
                  MSC DIGITAL DESIGN (MERIT)
                </span>
              </div>

              {/* 3 Hairline-Divided Capability Lists */}
              <div className="mt-[3.8rem]">
                {CAPABILITIES.map((section) => (
                  <div
                    key={section.category}
                    className="border-t border-[#46443d] py-[2.4rem]"
                  >
                    <h3 className="mb-[1.4rem] font-ui-mono text-[1.4rem] tracking-[0.06em] text-[#ff3831]">
                      {section.category}
                    </h3>
                    <ul className="space-y-[0.7rem]">
                      {section.items.map((item) => (
                        <li
                          key={item}
                          className="font-body-sans text-[1.5rem] leading-[1.5] text-[#fffddb80]"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
