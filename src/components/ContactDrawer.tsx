import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useIsDesktop } from "@/hooks/use-is-desktop";

interface ContactDrawerProps {
  open: boolean;
  onClose: () => void;
}

const EMAIL = "enternaldenzel@gmail.com";

export const ContactDrawer: React.FC<ContactDrawerProps> = ({
  open,
  onClose,
}) => {
  const isDesktop = useIsDesktop();
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [typeMenuOpen, setTypeMenuOpen] = useState(false);

  const PROJECT_TYPES = [
    "UI/UX & Web Design",
    "Design Systems & Framer",
    "Brand Identity & Visuals",
    "Full-Time Role (London)",
    "Front-End Build (React / Next.js)",
  ];

  const [form, setForm] = useState({
    name: "",
    email: "",
    company: "",
    projectType: "UI/UX & Web Design",
    message: "",
  });

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.section
          key="contact-drawer"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 18 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className={`studio-scroll fixed inset-x-0 bottom-0 z-[35] overflow-y-auto bg-[#181616] ${
            isDesktop ? "top-[18rem]" : "top-[9rem]"
          }`}
          aria-label="Start a project contact drawer"
        >
          <div
            className={`min-h-full w-full ${
              isDesktop ? "flex" : "flex flex-col"
            }`}
          >
            {/* LEFT COLUMN (36.364% on desktop) */}
            <div
              className={`flex flex-col justify-between p-[2.6rem] md:p-[4.5rem] ${
                isDesktop ? "w-[36.364%] border-r border-[#46443d]" : "w-full border-b border-[#46443d]"
              }`}
            >
              <div>
                <span className="font-ui-mono text-[1.3rem] tracking-[0.08em] text-[#ff3831]">
                  START A PROJECT
                </span>
                <h2 className="mt-[1.4rem] font-display-serif text-[4rem] uppercase leading-[1.15] text-[#fffddb] md:text-[5.2rem]">
                  Big idea? Let&apos;s build it.
                </h2>
                <p className="mt-[2.2rem] font-body-sans text-[1.8rem] leading-[1.45] text-[#fffddb80]">
                  Available for UI/UX Designer &amp; Engineer roles in London,
                  product design contracts, and end-to-end brand + web builds.
                </p>
              </div>

              <div className="mt-[4rem] space-y-[1.4rem] border-t border-[#46443d] pt-[2.8rem]">
                <div>
                  <div className="mb-[0.4rem] font-ui-mono text-[1.15rem] text-[#46443d]">
                    DIRECT EMAIL
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="group flex items-center gap-[1rem] font-ui-mono text-[1.4rem] text-[#fffddb] transition-colors hover:text-[#ff3831]"
                  >
                    <span>{EMAIL}</span>
                    <span className="rounded border border-[#fffddb26] px-[0.7rem] py-[0.2rem] text-[1rem] text-[#fffddb80] group-hover:border-[#ff3831] group-hover:text-[#ff3831]">
                      {copied ? "COPIED" : "COPY"}
                    </span>
                  </button>
                </div>

                <div className="flex items-center gap-[2.4rem] pt-[0.6rem]">
                  <a
                    href="https://www.linkedin.com/in/dnwankwo"
                    target="_blank"
                    rel="noreferrer"
                    className="font-ui-mono text-[1.4rem] text-[#fffddb] transition-colors hover:text-[#ff3831]"
                  >
                    LINKEDIN ↗
                  </a>
                  <a
                    href="https://github.com/dnwankwo"
                    target="_blank"
                    rel="noreferrer"
                    className="font-ui-mono text-[1.4rem] text-[#fffddb] transition-colors hover:text-[#ff3831]"
                  >
                    GITHUB ↗
                  </a>
                </div>
              </div>
            </div>

            {/* RIGHT AREA (63.636%, 7-col grid with 1px #46443d dividers on desktop) */}
            <div
              className={
                isDesktop
                  ? "grid w-[63.636%] grid-cols-7"
                  : "w-full"
              }
            >
              {/* Cols 1-6: Contact Form */}
              <div
                className={
                  isDesktop
                    ? "col-span-6 border-r border-[#46443d] p-[4.5rem]"
                    : "p-[2.6rem]"
                }
              >
                {submitted ? (
                  <div className="flex h-full min-h-[38rem] flex-col items-start justify-center rounded-[1rem] border border-[#46443d] bg-[#fffddb]/[0.02] p-[3.6rem]">
                    <span className="font-ui-mono text-[1.3rem] text-[#ff3831]">
                      MESSAGE RECEIVED
                    </span>
                    <h3 className="mt-[1.2rem] font-display-serif text-[3.4rem] uppercase text-[#fffddb]">
                      Thanks, {form.name || "friend"} — I&apos;ll be in touch
                      shortly.
                    </h3>
                    <p className="mt-[1.6rem] max-w-[48rem] font-body-sans text-[1.8rem] text-[#fffddb80]">
                      Your inquiry regarding{" "}
                      <span className="text-[#fffddb]">{form.projectType}</span>{" "}
                      has been noted. You can also reach me directly at{" "}
                      <span className="text-[#fffddb]">{EMAIL}</span>.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setForm({
                          name: "",
                          email: "",
                          company: "",
                          projectType: "UI/UX & Web Design",
                          message: "",
                        });
                      }}
                      className="mt-[3rem] rounded-[0.75rem] border border-[#fffddb26] px-[2rem] py-[1rem] font-ui-mono text-[1.3rem] text-[#fffddb] transition-colors hover:border-[#ff3831] hover:text-[#ff3831]"
                    >
                      SEND ANOTHER MESSAGE
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-[1.8rem]">
                    <div className="grid grid-cols-1 gap-[1.8rem] md:grid-cols-2">
                      <input
                        type="text"
                        required
                        placeholder="Your Name"
                        value={form.name}
                        onChange={(e) =>
                          setForm({ ...form, name: e.target.value })
                        }
                        className="h-[6.5rem] w-full rounded-[1rem] border border-[#fffddb26] bg-[#181616] px-[2rem] font-body-sans text-[1.5rem] leading-[1.5] text-[#fffddb] placeholder:text-[#fffddb80] focus:border-[#fffddb] focus:outline-none"
                      />
                      <input
                        type="email"
                        required
                        placeholder="Email Address"
                        value={form.email}
                        onChange={(e) =>
                          setForm({ ...form, email: e.target.value })
                        }
                        className="h-[6.5rem] w-full rounded-[1rem] border border-[#fffddb26] bg-[#181616] px-[2rem] font-body-sans text-[1.5rem] leading-[1.5] text-[#fffddb] placeholder:text-[#fffddb80] focus:border-[#fffddb] focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-[1.8rem] md:grid-cols-2">
                      <input
                        type="text"
                        placeholder="Company / Studio"
                        value={form.company}
                        onChange={(e) =>
                          setForm({ ...form, company: e.target.value })
                        }
                        className="h-[6.5rem] w-full rounded-[1rem] border border-[#fffddb26] bg-[#181616] px-[2rem] font-body-sans text-[1.5rem] leading-[1.5] text-[#fffddb] placeholder:text-[#fffddb80] focus:border-[#fffddb] focus:outline-none"
                      />
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setTypeMenuOpen((v) => !v)}
                          aria-haspopup="listbox"
                          aria-expanded={typeMenuOpen}
                          aria-label="Project Type"
                          className="flex h-[6.5rem] w-full items-center justify-between rounded-[1rem] border border-[#fffddb26] bg-[#181616] px-[2rem] text-left font-body-sans text-[1.5rem] text-[#fffddb] transition-colors hover:border-[#fffddb80] focus:border-[#fffddb] focus:outline-none"
                        >
                          <span className="truncate">{form.projectType}</span>
                          <span className="ml-[1rem] shrink-0 font-ui-mono text-[1.1rem] text-[#fffddb80]">
                            {typeMenuOpen ? "▲" : "▼"}
                          </span>
                        </button>
                        {typeMenuOpen && (
                          <ul
                            role="listbox"
                            className="absolute left-0 right-0 top-[calc(100%+0.6rem)] z-30 overflow-hidden rounded-[0.8rem] border border-[#46443d] bg-[#181616] py-[0.6rem] shadow-2xl"
                          >
                            {PROJECT_TYPES.map((option) => (
                              <li key={option}>
                                <button
                                  type="button"
                                  role="option"
                                  aria-selected={form.projectType === option}
                                  onClick={() => {
                                    setForm({ ...form, projectType: option });
                                    setTypeMenuOpen(false);
                                  }}
                                  className={`w-full px-[2rem] py-[1.1rem] text-left font-body-sans text-[1.5rem] transition-colors ${
                                    form.projectType === option
                                      ? "bg-[#fffddb]/10 text-[#fffddb]"
                                      : "text-[#fffddb80] hover:bg-[#fffddb]/[0.05] hover:text-[#fffddb]"
                                  }`}
                                >
                                  {option}
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>

                    <textarea
                      required
                      placeholder="Tell me about the product, timeline, or role..."
                      value={form.message}
                      onChange={(e) =>
                        setForm({ ...form, message: e.target.value })
                      }
                      className="h-[13.5rem] w-full resize-none rounded-[1rem] border border-[#fffddb26] bg-[#181616] p-[2rem] font-body-sans text-[1.5rem] leading-[1.5] text-[#fffddb] placeholder:text-[#fffddb80] focus:border-[#fffddb] focus:outline-none"
                    />

                    <button
                      type="submit"
                      className="h-[6.5rem] w-full rounded-[1rem] bg-[#ff3831] font-display-serif text-[2.5rem] text-[#fffddb] transition-all hover:brightness-110 active:scale-[0.99]"
                    >
                      Let&apos;s Connect!
                    </button>
                  </form>
                )}
              </div>

              {/* Col 7: Narrow Vertical Decorative Rail (desktop only) */}
              {isDesktop && (
                <div className="col-span-1 flex flex-col items-center justify-between py-[4.5rem] px-[1rem] text-center">
                  {/* Minimal #ff3831 spark / arrow SVG */}
                  <svg
                    viewBox="0 0 36 36"
                    className="h-[3.6rem] w-[3.6rem]"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M18 2V34M2 18H34M7 7L29 29M29 7L7 29"
                      stroke="#ff3831"
                      strokeWidth="1.8"
                    />
                  </svg>

                  <div className="space-y-[1.2rem] font-ui-mono text-[1.25rem] leading-[1.6] tracking-[0.08em] text-[#fffddb80]">
                    <div>BASED IN</div>
                    <div className="text-[#fffddb]">LONDON</div>
                    <div className="mx-auto h-px w-[2.4rem] bg-[#46443d]" />
                    <div>OPEN FOR</div>
                    <div className="text-[#ff3831]">ROLES</div>
                  </div>

                  <svg
                    viewBox="0 0 24 36"
                    className="h-[3.4rem] w-[2.2rem]"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M12 2V32M12 32L4 24M12 32L20 24"
                      stroke="#ff3831"
                      strokeWidth="1.6"
                    />
                  </svg>
                </div>
              )}
            </div>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
};
