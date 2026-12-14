import React, { useState } from "react";
import { motion } from "framer-motion";

const EMAIL = "enternaldenzel@gmail.com";

export const ConnectView: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    company: "",
    type: "UI/UX & Web Design",
    message: "",
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="no-scrollbar fixed inset-0 z-20 overflow-y-auto bg-[#0b0b0b] px-[16px] pt-[120px] pb-[96px] md:pt-[150px] md:pb-[84px]"
      aria-label="Connect"
    >
      <h1 className="work-title mb-[36px] md:mb-[56px]">
        Let&apos;s
        <br />
        Connect
      </h1>

      <div className="grid grid-cols-1 gap-[48px] md:grid-cols-12 md:gap-[24px]">
        {/* Left Direct Channels */}
        <div className="md:col-span-5">
          <div className="border-t border-[#ed1d30]/20 pt-[14px]">
            <div className="mono mb-[14px] text-[#ed1d30]/60">Availability</div>
            <p className="work-overview">
              Open to UI/UX Designer &amp; Engineer roles in London, design
              system contracts, and end-to-end product builds.
            </p>
          </div>

          <div className="mt-[40px] border-t border-[#ed1d30]/20">
            <button
              type="button"
              onClick={handleCopy}
              className="flex w-full items-center justify-between border-b border-[#ed1d30]/20 py-[14px] text-left transition-opacity hover:opacity-70"
            >
              <span className="mono text-[#ed1d30]/60">Email</span>
              <span className="flex items-center gap-[10px]">
                <span className="h3 text-[#ed1d30]">{EMAIL}</span>
                <span className="mono rounded-[2px] bg-[#ed1d30]/15 px-[6px] py-[3px] text-[#ed1d30]">
                  {copied ? "Copied" : "Copy"}
                </span>
              </span>
            </button>

            <a
              href="https://www.linkedin.com/in/dnwankwo"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between border-b border-[#ed1d30]/20 py-[14px] transition-opacity hover:opacity-70"
            >
              <span className="mono text-[#ed1d30]/60">LinkedIn</span>
              <span className="h3 text-[#ed1d30]">in/dnwankwo ↗</span>
            </a>

            <a
              href="https://github.com/dnwankwo"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between border-b border-[#ed1d30]/20 py-[14px] transition-opacity hover:opacity-70"
            >
              <span className="mono text-[#ed1d30]/60">GitHub</span>
              <span className="h3 text-[#ed1d30]">github.com/dnwankwo ↗</span>
            </a>

            <div className="flex items-center justify-between border-b border-[#ed1d30]/20 py-[14px]">
              <span className="mono text-[#ed1d30]/60">Base</span>
              <span className="h3 text-[#ed1d30]">London, United Kingdom</span>
            </div>
          </div>
        </div>

        {/* Right Minimal Inquiry Form */}
        <div className="md:col-span-7 md:pl-[24px]">
          <div className="border-t border-[#ed1d30]/20 pt-[14px]">
            <div className="mono mb-[20px] text-[#ed1d30]/60">
              Start A Conversation
            </div>

            {submitted ? (
              <div className="border border-[#ed1d30]/25 p-[28px]">
                <div className="mono text-[#ed1d30]/65">Transmission Sent</div>
                <p className="work-overview mt-[12px]">
                  Thanks {form.name || "there"} — I&apos;ll reply shortly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setForm({
                      name: "",
                      email: "",
                      company: "",
                      type: "UI/UX & Web Design",
                      message: "",
                    });
                  }}
                  className="mt-[24px] inline-flex h-[40px] items-center rounded-[2px] bg-[#ed1d30] px-[18px] mono text-[#0b0b0b] transition-opacity hover:opacity-85"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-[16px]">
                <div className="grid grid-cols-1 gap-[16px] sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    placeholder="NAME *"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="h-[48px] w-full border border-[#ed1d30]/25 bg-transparent px-[14px] mono text-[12px] text-[#ed1d30] placeholder:text-[#ed1d30]/45 focus:border-[#ed1d30] focus:outline-none"
                  />
                  <input
                    type="email"
                    required
                    placeholder="EMAIL *"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    className="h-[48px] w-full border border-[#ed1d30]/25 bg-transparent px-[14px] mono text-[12px] text-[#ed1d30] placeholder:text-[#ed1d30]/45 focus:border-[#ed1d30] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-[16px] sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="COMPANY / STUDIO"
                    value={form.company}
                    onChange={(e) =>
                      setForm({ ...form, company: e.target.value })
                    }
                    className="h-[48px] w-full border border-[#ed1d30]/25 bg-transparent px-[14px] mono text-[12px] text-[#ed1d30] placeholder:text-[#ed1d30]/45 focus:border-[#ed1d30] focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="SCOPE / ROLE"
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="h-[48px] w-full border border-[#ed1d30]/25 bg-transparent px-[14px] mono text-[12px] text-[#ed1d30] placeholder:text-[#ed1d30]/45 focus:border-[#ed1d30] focus:outline-none"
                  />
                </div>

                <textarea
                  required
                  placeholder="BRIEF DESCRIPTION OF PROJECT OR ROLE *"
                  value={form.message}
                  onChange={(e) =>
                    setForm({ ...form, message: e.target.value })
                  }
                  className="h-[130px] w-full resize-none border border-[#ed1d30]/25 bg-transparent p-[14px] mono text-[12px] leading-[1.5] text-[#ed1d30] placeholder:text-[#ed1d30]/45 focus:border-[#ed1d30] focus:outline-none"
                />

                <button
                  type="submit"
                  className="inline-flex h-[48px] w-full items-center justify-center rounded-[2px] bg-[#ed1d30] h3 text-[#0b0b0b] transition-opacity hover:opacity-85 sm:w-auto sm:px-[36px]"
                >
                  Send Inquiry →
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </motion.section>
  );
};
