import React, { useState } from "react";
import { motion } from "framer-motion";

const EMAIL = "enternaldenzel@gmail.com";
const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";
const WEB3FORMS_KEY = "1f99933e-5d2b-4bfd-808d-4d5e26a44547";

export const ConnectView: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    company: "",
    type: "UI/UX & Web Design",
    message: "",
    honey: "",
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setError(null);

    try {
      const res = await fetch(WEB3FORMS_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: `Portfolio Inquiry: ${form.type || "Project"} — ${form.name}`,
          from_name: form.name,
          replyto: form.email,
          name: form.name,
          email: form.email,
          company: form.company || "Not specified",
          scope: form.type || "General inquiry",
          message: form.message,
          botcheck: Boolean(form.honey),
        }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || "Failed to send message");
      }
      setSubmitted(true);
    } catch {
      setError(
        `Couldn't send automatically right now. Please email ${EMAIL} directly.`
      );
    } finally {
      setSending(false);
    }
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
          <div className="border-t border-[#ed1d30]/25 pt-[14px]">
            <div className="mono mb-[14px] text-[#ed1d30]">Availability</div>
            <p className="work-overview">
              UI/UX Designer &amp; Engineer building in React, Framer, and
              WordPress for small studios and independent brands. Open to roles
              in London and select freelance projects.
            </p>
          </div>

          <div className="mt-[40px] border-t border-white/15">
            <button
              type="button"
              onClick={handleCopy}
              className="flex w-full items-center justify-between border-b border-white/15 py-[14px] text-left transition-opacity hover:opacity-75"
            >
              <span className="mono text-[#a8a7a1]">Email</span>
              <span className="flex items-center gap-[10px]">
                <span className="h3 text-[#ebeae6]">{EMAIL}</span>
                <span className="mono rounded-[2px] bg-[#ed1d30]/15 px-[6px] py-[3px] text-[#ed1d30]">
                  {copied ? "Copied" : "Copy"}
                </span>
              </span>
            </button>

            <a
              href="https://www.linkedin.com/in/dnwankwo"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between border-b border-white/15 py-[14px] transition-opacity hover:opacity-75"
            >
              <span className="mono text-[#a8a7a1]">LinkedIn</span>
              <span className="h3 text-[#ebeae6]">in/dnwankwo ↗</span>
            </a>

            <a
              href="https://github.com/dnwankwo"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between border-b border-white/15 py-[14px] transition-opacity hover:opacity-75"
            >
              <span className="mono text-[#a8a7a1]">GitHub</span>
              <span className="h3 text-[#ebeae6]">github.com/dnwankwo ↗</span>
            </a>

            <div className="flex items-center justify-between border-b border-white/15 py-[14px]">
              <span className="mono text-[#a8a7a1]">Base</span>
              <span className="h3 text-[#ebeae6]">London, United Kingdom</span>
            </div>
          </div>
        </div>

        {/* Right Minimal Inquiry Form */}
        <div className="md:col-span-7 md:pl-[24px]">
          <div className="border-t border-[#ed1d30]/25 pt-[14px]">
            <div className="mono mb-[20px] text-[#ed1d30]">
              Start A Conversation
            </div>

            {submitted ? (
              <div className="border border-white/15 p-[28px]">
                <div className="mono text-[#a8a7a1]">Transmission Sent</div>
                <p className="work-overview mt-[12px]">
                  Thanks {form.name || "there"} — I&apos;ll reply shortly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setError(null);
                    setForm({
                      name: "",
                      email: "",
                      company: "",
                      type: "UI/UX & Web Design",
                      message: "",
                      honey: "",
                    });
                  }}
                  className="mt-[24px] inline-flex h-[40px] items-center rounded-[2px] bg-[#ed1d30] px-[18px] mono text-[#0b0b0b] transition-opacity hover:opacity-85"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-[16px]">
                <input
                  type="text"
                  name="botcheck"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.honey}
                  onChange={(e) => setForm({ ...form, honey: e.target.value })}
                  className="hidden"
                  aria-hidden="true"
                />
                <div className="grid grid-cols-1 gap-[16px] sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    placeholder="NAME *"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="h-[48px] w-full border border-white/20 bg-transparent px-[14px] font-sans text-[14px] text-[#ebeae6] placeholder:font-mono placeholder:text-[12px] placeholder:uppercase placeholder:text-[#a8a7a1] focus:border-[#ed1d30] focus:outline-none"
                  />
                  <input
                    type="email"
                    required
                    placeholder="EMAIL *"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    className="h-[48px] w-full border border-white/20 bg-transparent px-[14px] font-sans text-[14px] text-[#ebeae6] placeholder:font-mono placeholder:text-[12px] placeholder:uppercase placeholder:text-[#a8a7a1] focus:border-[#ed1d30] focus:outline-none"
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
                    className="h-[48px] w-full border border-white/20 bg-transparent px-[14px] font-sans text-[14px] text-[#ebeae6] placeholder:font-mono placeholder:text-[12px] placeholder:uppercase placeholder:text-[#a8a7a1] focus:border-[#ed1d30] focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="SCOPE / ROLE"
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="h-[48px] w-full border border-white/20 bg-transparent px-[14px] font-sans text-[14px] text-[#ebeae6] placeholder:font-mono placeholder:text-[12px] placeholder:uppercase placeholder:text-[#a8a7a1] focus:border-[#ed1d30] focus:outline-none"
                  />
                </div>

                <textarea
                  required
                  placeholder="BRIEF DESCRIPTION OF PROJECT OR ROLE *"
                  value={form.message}
                  onChange={(e) =>
                    setForm({ ...form, message: e.target.value })
                  }
                  className="h-[130px] w-full resize-none border border-white/20 bg-transparent p-[14px] font-sans text-[14px] leading-[1.6] text-[#ebeae6] placeholder:font-mono placeholder:text-[12px] placeholder:uppercase placeholder:text-[#a8a7a1] focus:border-[#ed1d30] focus:outline-none"
                />

                {error && (
                  <p className="mono whitespace-normal leading-[1.5] text-[#ed1d30]">
                    {error}{" "}
                    <a
                      href={`mailto:${EMAIL}?subject=${encodeURIComponent(
                        `Portfolio Inquiry: ${form.type} — ${form.name}`
                      )}&body=${encodeURIComponent(form.message)}`}
                      className="underline"
                    >
                      Open mail app ↗
                    </a>
                  </p>
                )}

                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex h-[48px] w-full items-center justify-center rounded-[2px] bg-[#ed1d30] h3 text-[#0b0b0b] transition-opacity hover:opacity-85 disabled:cursor-wait disabled:opacity-50 sm:w-auto sm:px-[36px]"
                >
                  {sending ? "Sending..." : "Send Inquiry →"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </motion.section>
  );
};
