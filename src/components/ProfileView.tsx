import React from "react";
import { motion } from "framer-motion";
import denzelPortrait from "@/assets/denzel-portrait.jpg";

const EXPERIENCE = [
  {
    index: "01",
    role: "Anubis Fitness",
    title: "Web & Digital Designer",
    period: "JAN 2026 — OCT 2026",
    detail:
      "Redesigned and rebuilt the gym web platform in WordPress + custom React & Stripe workflows (+30% active memberships in 2 months, -20% bounce rate in week 1).",
  },
  {
    index: "02",
    role: "Saddington Baynes",
    title: "Web & Digital Designer (Contract)",
    period: "2025 — 2026",
    detail:
      "Shipped 6 responsive Framer pages, a 6-module reusable component library, and a new horizontal CGI case study gallery standard for saddingtonbaynes.com.",
  },
  {
    index: "03",
    role: "MightyEVE",
    title: "Marketing & Design Intern",
    period: "2024",
    detail:
      "Delivered Shopify storefronts, e-commerce campaigns, newsletters, and coordinated studio photoshoot production.",
  },
  {
    index: "04",
    role: "Freelance",
    title: "Digital Illustrator & Brand Designer",
    period: "2020 — 2024",
    detail:
      "Brand identities, logos, visual systems, and motion overlays for 10+ independent clients across music, sport, and fashion.",
  },
];

const CAPABILITIES = [
  {
    label: "Design",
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
    label: "Engineering",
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
    label: "Tools & Motion",
    items: [
      "Figma",
      "Photoshop / Illustrator / InDesign",
      "After Effects & Premiere Pro",
    ],
  },
];

export const ProfileView: React.FC = () => {
  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="no-scrollbar fixed inset-0 z-20 overflow-y-auto bg-[#0b0b0b] px-[16px] pt-[120px] pb-[96px] md:pt-[150px] md:pb-[84px]"
      aria-label="Profile"
    >
      <h1 className="work-title mb-[36px] md:mb-[56px]">
        UI/UX Designer
        <br />
        &amp; Engineer
      </h1>

      <div className="grid grid-cols-1 gap-[48px] md:grid-cols-12 md:gap-[24px]">
        {/* Left Bio & Education */}
        <div className="md:col-span-5">
          <div className="border-t border-[#ed1d30]/25 pt-[14px]">
            <div className="mono mb-[14px] text-[#ed1d30]">About</div>
            <p className="work-overview">
              UI/UX Designer &amp; Engineer building in React, Framer, and
              WordPress for small studios and independent brands — bridging
              brand identity, responsive web systems, and production front-end
              code from London.
            </p>
          </div>

          <div className="mt-[40px] border-t border-[#ed1d30]/25">
            <div className="flex items-baseline justify-between gap-[16px] border-b border-white/15 py-[12px]">
              <span className="mono text-[#a8a7a1]">Education</span>
              <span className="h3 whitespace-normal text-right text-[#ebeae6]">
                MSc Digital Design &amp; Branding (Merit)
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-[16px] border-b border-white/15 py-[12px]">
              <span className="mono text-[#a8a7a1]">University</span>
              <span className="h3 whitespace-normal text-right text-[#ebeae6]">
                Brunel University London
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-[16px] border-b border-white/15 py-[12px]">
              <span className="mono text-[#a8a7a1]">Location</span>
              <span className="h3 whitespace-normal text-right text-[#ebeae6]">London, UK</span>
            </div>
            <a
              href="/Denzel_Nwankwo_Digital_Designer_CV.pdf"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between gap-[16px] border-b border-white/15 py-[14px] transition-opacity hover:opacity-75"
            >
              <span className="mono text-[#a8a7a1]">Curriculum Vitae</span>
              <span className="h3 text-[#ed1d30]">Download CV (PDF) ↗</span>
            </a>
          </div>

          <figure className="mt-[32px] space-y-[8px]">
            <div className="aspect-square w-full overflow-hidden border border-white/15 bg-[#121212]">
              <img
                src={denzelPortrait}
                alt="Denzel Nwankwo"
                draggable={false}
                className="h-full w-full object-cover"
              />
            </div>
            <figcaption className="mono text-[#a8a7a1]">
              Denzel Nwankwo — London, UK
            </figcaption>
          </figure>
        </div>

        {/* Right Experience & Capabilities */}
        <div className="md:col-span-7 md:pl-[24px]">
          <div className="border-t border-[#ed1d30]/25 pt-[14px]">
            <div className="mono mb-[18px] text-[#ed1d30]">Experience</div>
            <div>
              {EXPERIENCE.map((exp) => (
                <div
                  key={exp.index}
                  className="border-t border-white/15 py-[16px] last:border-b"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-[12px]">
                    <div className="flex flex-wrap items-baseline gap-[12px]">
                      <span className="mono text-[#a8a7a1]">
                        {exp.index}
                      </span>
                      <span className="h3 text-[#ebeae6]">{exp.role}</span>
                      <span className="mono text-[#a8a7a1]">
                        / {exp.title}
                      </span>
                    </div>
                    <span className="mono text-[#a8a7a1]">{exp.period}</span>
                  </div>
                  <p className="work-body mt-[10px] pl-[32px] text-[#ebeae6]/85">
                    {exp.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 3-Column Capabilities */}
          <div className="mt-[48px] grid grid-cols-1 gap-[24px] sm:grid-cols-3">
            {CAPABILITIES.map((cap) => (
              <div
                key={cap.label}
                className="border-t border-[#ed1d30]/25 pt-[14px]"
              >
                <div className="mono mb-[14px] text-[#ed1d30]">
                  {cap.label}
                </div>
                <ul className="space-y-[8px]">
                  {cap.items.map((item) => (
                    <li
                      key={item}
                      className="font-sans text-[14px] leading-[1.45] text-[#ebeae6]/85"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
};
