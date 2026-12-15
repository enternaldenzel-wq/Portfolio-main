import projectUrban from "@/assets/project-urban.jpg";
import projectRose from "@/assets/project-rose.png";
import projectPillatea from "@/assets/project-pillatea.png";
import projectFancast from "@/assets/project-fancast.jpg";
import projectSauce from "@/assets/project-sauce.jpg";
import anubisHifi1 from "@/assets/anubis/anubis-hifi-1.jpg";
import anubisHifi3 from "@/assets/anubis/anubis-hifi-3.jpg";
import anubisOld1 from "@/assets/anubis/anubis-old-1.jpg";
import anubisEthos from "@/assets/anubis/Ethos.png";
import anubisPlans from "@/assets/anubis/Plans.png";
import anubisSketch1 from "@/assets/anubis/Sketch1.png";
import sbNew1 from "@/assets/saddington/sb-new-1.png";
import sbNew2 from "@/assets/saddington/sb-new-2.png";
import sbNew3 from "@/assets/saddington/sb-new-3.png";
import sbNew4 from "@/assets/saddington/sb-new-4.png";
import sbNew5 from "@/assets/saddington/sb-new-5.png";
import sbNew6 from "@/assets/saddington/sb-new-6.png";
import hhgLanding from "@/assets/hitchhikers/landing-page.png";
import hhgAbout from "@/assets/hitchhikers/about-the-show.png";
import hhgCreatives from "@/assets/hitchhikers/creatives.png";
import hhgSubscribe from "@/assets/hitchhikers/newsletter-subscribe.png";
import hhgVenue from "@/assets/hitchhikers/venue.png";
import hhgFooter from "@/assets/hitchhikers/footer.png";
import migraineDesktopFinal from "@/assets/migraine/desktop-final.png";
import migraineDesktopWireframe from "@/assets/migraine/desktop-wireframe.png";
import migraineMobileFinal from "@/assets/migraine/mobile-final.png";
import migraineMobileWireframe from "@/assets/migraine/mobile-wireframe.png";
import migraineBriefRationale from "@/assets/migraine/brief-rationale.png";
import skcDesktopHero from "@/assets/silver-king/desktop-hero.png";
import skcBrandLockup from "@/assets/silver-king/brand-lockup.png";
import skcCardMockup from "@/assets/silver-king/business-card-mockup.png";
import skcCapMockup from "@/assets/silver-king/cap-mockup.png";
import skcTennisMockup from "@/assets/silver-king/tennis-court-mockup.png";
import skcHoardingMockup from "@/assets/silver-king/hoarding-mockup.png";
import arcNicole from "@/assets/archive/archive-new-2.png";
import arcVerstappen from "@/assets/archive/archive-new-4.png";
import arcYeezy from "@/assets/archive/img17.jpg";
import arcOculus from "@/assets/archive/img18.jpg";
import arcPorsche from "@/assets/archive/img19.jpg";
import arcIoniq from "@/assets/archive/img20.jpg";
import arcPhoto1 from "@/assets/archive/img36.jpg";
import arcPhoto2 from "@/assets/archive/img37.jpg";
import arcGarage from "@/assets/archive/img43.jpg";
import arcFog from "@/assets/archive/img45.jpg";
import arcColorLight from "@/assets/archive/img46.jpg";
import arcSkyShoes from "@/assets/archive/img51.jpg";
import arcStillLife from "@/assets/archive/img52.jpg";
import arcPercy1 from "@/assets/archive/img56.jpg";
import arcPercy2 from "@/assets/archive/img57.jpg";
import arcPercy3 from "@/assets/archive/img61.jpg";
import arcYarimiDark from "@/assets/archive/img77.jpg";
import arcYarimiLight from "@/assets/archive/img78.jpg";
import sauceCover from "@/assets/the-sauce/sauce-cover.jpg";
import sauceScript from "@/assets/the-sauce/sauce-script-story.jpg";
import sauceStoryboard1 from "@/assets/the-sauce/sauce-storyboard-1.jpg";
import sauceEquipment from "@/assets/the-sauce/sauce-equipment.jpg";
import sauceEditing from "@/assets/the-sauce/sauce-editing.jpg";
import sauceAudio from "@/assets/the-sauce/sauce-audio-ableton.jpg";
import saucePreview from "@/assets/the-sauce/sauce-preview.mp4";

export type ProjectType = "CLIENT" | "INTERVIEW BRIEF" | "MSC PROJECT" | "ARCHIVE";

export interface ProjectMediaFrame {
  id: string;
  caption: string;
  aspect: "wide" | "square";
  artboardId: string;
  imageSrc?: string;
  /** Optional looping muted video source (e.g. '/media/anubis-hero.mp4') */
  videoSrc?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  type: ProjectType;
  industry: string;
  year: string;
  summary: string;
  impact?: string;
  note?: string;
  services: string[];
  /** Full-bleed slider/list cover image. Falls back to `coverBg` gradient when absent. */
  cover?: string;
  /** Optional muted looping cover video shown on the homepage slider & gallery card. */
  coverVideo?: string;
  coverBg?: string;
  frames: ProjectMediaFrame[];
}

export const INTERVIEW_BRIEF_DISCLAIMER =
  "Unpaid design exercise completed during an interview process — not commissioned or commercially shipped. Company name redacted ([Redacted]) for confidentiality.";

export const TICKER_TEXT =
  "Anubis Fitness memberships up 30% post-relaunch • 6 Framer pages shipped for Saddington Baynes • MSc Digital Design & Branding (Merit) • Open to UI/UX Designer & Engineer roles in London • ";

export const PROJECTS: ProjectItem[] = [
  {
    id: "anubis-fitness",
    title: "Anubis Fitness",
    type: "CLIENT",
    industry: "Fitness & Web",
    year: "2026",
    summary:
      "End-to-end brand relaunch, responsive web rebuild, and membership conversion architecture for an independent Stanmore gym. Replaced a bare-bones template with a bespoke industrial visual language, custom React components inside WordPress, and a frictionless Stripe signup pipeline.",
    impact:
      "140 active members (up from 100 in two months), −20% bounce rate in month one (Google Analytics).",
    services: ["Web Design", "Front-End Code", "WordPress", "React", "Stripe"],
    cover: anubisHifi1,
    frames: [
      {
        id: "anubis-1",
        caption: "Relaunch homepage — Strength in the Squad",
        aspect: "wide",
        artboardId: "anubis-hero",
        imageSrc: anubisHifi1,
      },
      {
        id: "anubis-2",
        caption: "Before — the original template site",
        aspect: "wide",
        artboardId: "anubis-mark",
        imageSrc: anubisOld1,
      },
      {
        id: "anubis-3",
        caption: "Ethos grid — Arsenal, Squad, Momentum, Grind",
        aspect: "wide",
        artboardId: "anubis-metrics",
        imageSrc: anubisEthos,
      },
      {
        id: "anubis-4",
        caption: "Why choose us — 140 active members",
        aspect: "wide",
        artboardId: "anubis-stripe",
        imageSrc: anubisHifi3,
      },
      {
        id: "anubis-5",
        caption: "Plans & Stripe-powered membership flow",
        aspect: "wide",
        artboardId: "anubis-mobile",
        imageSrc: anubisPlans,
      },
      {
        id: "anubis-6",
        caption: "Early sketches & wireframes",
        aspect: "wide",
        artboardId: "anubis-campaign",
        imageSrc: anubisSketch1,
      },
    ],
  },
  {
    id: "saddington-baynes",
    title: "Saddington Baynes",
    type: "CLIENT",
    industry: "Creative Studio",
    year: "2025–2026",
    summary:
      "Contract web design and Framer engineering for a London CGI and creative production studio (Alongside Global). Collaborated directly with the CEO and senior directors to ship six production pages, a reusable six-module component system, and a new horizontal case-study gallery standard.",
    impact:
      "6 responsive pages and a 6-module reusable component library shipped in Framer.",
    services: ["Web Design", "Framer", "Figma", "Design Systems"],
    cover: sbNew2,
    frames: [
      {
        id: "sb-1",
        caption: "Homepage — Creative Production for Healthcare + Pharma",
        aspect: "wide",
        artboardId: "sb-hero",
        imageSrc: sbNew2,
      },
      {
        id: "sb-2",
        caption: "Services overview & modular sections",
        aspect: "wide",
        artboardId: "sb-modules",
        imageSrc: sbNew1,
      },
      {
        id: "sb-3",
        caption: "Projects index & navigation flow",
        aspect: "wide",
        artboardId: "sb-nav",
        imageSrc: sbNew3,
      },
      {
        id: "sb-4",
        caption: "CGI & 3D case study layout",
        aspect: "wide",
        artboardId: "sb-cgi",
        imageSrc: sbNew4,
      },
      {
        id: "sb-5",
        caption: "Responsive grid & content blocks",
        aspect: "wide",
        artboardId: "sb-grid",
        imageSrc: sbNew5,
      },
      {
        id: "sb-6",
        caption: "Horizontal project gallery — new studio standard",
        aspect: "wide",
        artboardId: "sb-gallery",
        imageSrc: sbNew6,
      },
    ],
  },
  {
    id: "silver-king-club",
    title: "The Silver King Club",
    type: "INTERVIEW BRIEF",
    industry: "Luxury Hospitality",
    year: "2026",
    summary:
      "Standalone Bahamian beach club & marina sub-brand — primary tarpon identity system, 1440px landing page, 8' × 4' site hoarding, embossed business cards, and embroidered cap completed in 5 days.",
    note: "Design test brief for [Redacted] (unpaid concept).",
    services: ["Brand Identity", "Web Design", "Print Collateral", "Figma & Adobe"],
    cover: skcDesktopHero,
    coverBg: "linear-gradient(145deg, #163020 0%, #0e2015 60%, #09140d 100%)",
    frames: [
      { id: "skc-1", caption: "Flagship Landing Page Hero — Explore Silver King", aspect: "wide", artboardId: "skc-hero", imageSrc: skcDesktopHero },
      { id: "skc-2", caption: "Primary Wordmark & Circular Tarpon Crest Lockup", aspect: "square", artboardId: "skc-crest", imageSrc: skcBrandLockup },
      { id: "skc-3", caption: "Embossed Business Cards — Membership Director", aspect: "square", artboardId: "skc-cards", imageSrc: skcCardMockup },
      { id: "skc-4", caption: "Embroidered Clubhouse Cap Swag", aspect: "square", artboardId: "skc-cap", imageSrc: skcCapMockup },
      { id: "skc-5", caption: "Courtside Leisure — Branded Tarpon Crest Tennis Court", aspect: "square", artboardId: "skc-type", imageSrc: skcTennisMockup },
      { id: "skc-6", caption: "8' × 4' Site Perimeter Construction Hoarding", aspect: "wide", artboardId: "skc-hoarding", imageSrc: skcHoardingMockup },
    ],
  },
  {
    id: "this-is-migraine",
    title: "THIS IS MIGRAINE.",
    type: "INTERVIEW BRIEF",
    industry: "Healthcare / Awareness",
    year: "2026",
    summary:
      "Responsive UK public-awareness landing page (Desktop 1440px & Mobile 390px) for the fictional Northline Health Foundation — designed in 2–3 hours in Figma with WCAG AA contrast and calm visual pacing.",
    note: "Timed interview exercise for [Redacted] (unpaid concept).",
    services: ["UI/UX Design", "Responsive Web", "Figma", "Art Direction"],
    cover: migraineDesktopFinal,
    coverBg: "linear-gradient(145deg, #1b365d 0%, #0e1e36 60%, #091221 100%)",
    frames: [
      { id: "tim-1", caption: "Final Desktop (1440px) — THIS IS MIGRAINE.", aspect: "wide", artboardId: "tim-hero", imageSrc: migraineDesktopFinal },
      { id: "tim-2", caption: "Final Mobile (390px) — stacked cards & 2×5 grid", aspect: "wide", artboardId: "tim-tokens", imageSrc: migraineMobileFinal },
      { id: "tim-3", caption: "5-colour brief extraction & creative rationale", aspect: "wide", artboardId: "tim-cards", imageSrc: migraineBriefRationale },
      { id: "tim-4", caption: "Starter wireframe — Desktop (1440px)", aspect: "wide", artboardId: "tim-mode", imageSrc: migraineDesktopWireframe },
      { id: "tim-5", caption: "Starter wireframe — Mobile (390px)", aspect: "wide", artboardId: "tim-components", imageSrc: migraineMobileWireframe },
    ],
  },
  {
    id: "hitchhikers-guide",
    title: "The Hitchhiker's Guide",
    type: "INTERVIEW BRIEF",
    industry: "Theatre & Interactive Web",
    year: "2026",
    summary:
      "Desktop homepage prototype for The Hitchhiker's Guide to the Galaxy West End run at Riverside Studios — built in 9 days from limited briefing-stage assets using Figma, Photoshop, and After Effects.",
    note: "Second-stage creative challenge for [Redacted] (unpaid concept).",
    services: ["UI/UX Design", "Figma Prototype", "Photoshop", "After Effects"],
    cover: hhgLanding,
    coverBg: "radial-gradient(circle at 50% 40%, #12361a 0%, #060b07 72%)",
    frames: [
      { id: "hhg-1", caption: "Homepage hero — navigation, Book Now CTA & retro-hardware display", aspect: "wide", artboardId: "hhg-hero", imageSrc: hhgLanding },
      { id: "hhg-2", caption: "About The Show — weathered monitor frame & press reviews", aspect: "wide", artboardId: "hhg-cli", imageSrc: hhgAbout },
      { id: "hhg-3", caption: "Cast & Creative — character portraits & glowing badges", aspect: "wide", artboardId: "hhg-keys", imageSrc: hhgCreatives },
      { id: "hhg-4", caption: "Subscribe — green phosphor CRT terminal form", aspect: "wide", artboardId: "hhg-radar", imageSrc: hhgSubscribe },
      { id: "hhg-5", caption: "Venue — Riverside Studios location & directions", aspect: "wide", artboardId: "hhg-entry42", imageSrc: hhgVenue },
      { id: "hhg-6", caption: "Footer — handheld Guide newsletter device", aspect: "wide", artboardId: "hhg-reader", imageSrc: hhgFooter },
    ],
  },
  {
    id: "the-sauce",
    title: "The Sauce",
    type: "MSC PROJECT",
    industry: "Film, Brand & Sound",
    year: "2025",
    summary:
      "MSc Digital Design & Branding project at Brunel University London — a humorous 1-minute promotional short film, 22-page editorial report, and original Ableton soundtrack directed, shot on Sony PXW-FS7, and graded in Premiere Pro.",
    services: ["Art Direction", "Cinematography", "Premiere Pro", "Ableton Live"],
    cover: sauceCover,
    coverVideo: saucePreview,
    coverBg: "linear-gradient(145deg, #d9480f 0%, #6b1f06 60%, #180904 100%)",
    frames: [
      { id: "ts-1", caption: "The Sauce — Written Report cover", aspect: "wide", artboardId: "ts-cover", imageSrc: sauceCover },
      { id: "ts-2", caption: "Script & visual storytelling stills", aspect: "square", artboardId: "ts-script", imageSrc: sauceScript },
      { id: "ts-3", caption: "Hand-drawn production storyboards", aspect: "square", artboardId: "ts-board", imageSrc: sauceStoryboard1 },
      { id: "ts-4", caption: "Sony PXW-FS7 & lighting kit", aspect: "square", artboardId: "ts-kit", imageSrc: sauceEquipment },
      { id: "ts-5", caption: "Premiere Pro S-Log3 colour grading", aspect: "square", artboardId: "ts-grade", imageSrc: sauceEditing },
      { id: "ts-6", caption: "Ableton Live 12 Lite sound design", aspect: "wide", artboardId: "ts-audio", imageSrc: sauceAudio },
    ],
  },
  {
    id: "selected-brand-visuals",
    title: "Selected Brand & Visuals",
    type: "ARCHIVE",
    industry: "Music, Sport & Fashion",
    year: "2020–2025",
    summary:
      "Archive of brand identities, UI concepts, campaign posters, and fashion photography delivered for independent clients and personal explorations.",
    services: ["Brand Identity", "Web UI", "Art Direction", "Photography"],
    cover: arcYarimiDark,
    frames: [
      { id: "arc-7", caption: "Yarimi University — web & brand (dark)", aspect: "wide", artboardId: "arc-yarimi-dark", imageSrc: arcYarimiDark },
      { id: "arc-8", caption: "Yarimi University — web & brand (light)", aspect: "wide", artboardId: "arc-yarimi-light", imageSrc: arcYarimiLight },
      { id: "arc-1", caption: "NICOLE Est. London — brand identity", aspect: "wide", artboardId: "arc-nicole", imageSrc: arcNicole },
      { id: "arc-2", caption: "Max Verstappen F1 — motorsport poster", aspect: "square", artboardId: "arc-verstappen", imageSrc: arcVerstappen },
      { id: "arc-3", caption: "Adidas Yeezy 500 — e-commerce UI", aspect: "wide", artboardId: "arc-yeezy", imageSrc: arcYeezy },
      { id: "arc-4", caption: "Oculus Rift — product web UI", aspect: "wide", artboardId: "arc-oculus", imageSrc: arcOculus },
      { id: "arc-5", caption: "Porsche Taycan — automotive UI", aspect: "wide", artboardId: "arc-porsche", imageSrc: arcPorsche },
      { id: "arc-6", caption: "Hyundai Ioniq 5 — hero UI concept", aspect: "wide", artboardId: "arc-ioniq", imageSrc: arcIoniq },
      { id: "arc-9", caption: "MightyEVE Sky Campaign", aspect: "wide", artboardId: "arc-sky", imageSrc: arcSkyShoes },
      { id: "arc-10", caption: "Percy London — tracksuit lookbook (01)", aspect: "square", artboardId: "arc-percy-1", imageSrc: arcPercy1 },
      { id: "arc-11", caption: "Percy London — tracksuit lookbook (02)", aspect: "square", artboardId: "arc-percy-2", imageSrc: arcPercy2 },
      { id: "arc-12", caption: "Percy London — hoodie campaign", aspect: "square", artboardId: "arc-percy-3", imageSrc: arcPercy3 },
      { id: "arc-13", caption: "Urban lookbook — garage shoot", aspect: "wide", artboardId: "arc-garage", imageSrc: arcGarage },
      { id: "arc-14", caption: "Night editorial — fog portrait", aspect: "wide", artboardId: "arc-fog", imageSrc: arcFog },
      { id: "arc-15", caption: "Editorial portrait — colour light", aspect: "wide", artboardId: "arc-colour", imageSrc: arcColorLight },
      { id: "arc-16", caption: "Portrait & event photography (01)", aspect: "wide", artboardId: "arc-photo-1", imageSrc: arcPhoto1 },
      { id: "arc-17", caption: "Nightlife & crowd photography (02)", aspect: "wide", artboardId: "arc-photo-2", imageSrc: arcPhoto2 },
      { id: "arc-18", caption: "Mighty Eve Campaign", aspect: "square", artboardId: "arc-still", imageSrc: arcStillLife },
    ],
  },
];
