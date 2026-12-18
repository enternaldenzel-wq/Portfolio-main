import anubisHifi1 from "@/assets/anubis/anubis-hifi-1.jpg";
import anubisHifi3 from "@/assets/anubis/anubis-hifi-3.jpg";
import anubisHifi4 from "@/assets/anubis/anubis-hifi-4.jpg";
import anubisOld1 from "@/assets/anubis/anubis-old-1.jpg";
import anubisOld2 from "@/assets/anubis/anubis-old-2.jpg";
import anubisOld3 from "@/assets/anubis/anubis-old-3.jpg";
import anubisEthos from "@/assets/anubis/Ethos.png";
import anubisMembership from "@/assets/anubis/Membership.jpg";
import anubisSketch1 from "@/assets/anubis/Sketch1.png";
import anubisSketch2 from "@/assets/anubis/Sketch2.png";
import anubisWalkthrough from "@/assets/anubis/anubis-walkthrough.mp4";
import sbNew1 from "@/assets/saddington/sb-new-1.png";
import sbNew2 from "@/assets/saddington/sb-new-2.png";
import sbNew3 from "@/assets/saddington/sb-new-3.png";
import sbNew4 from "@/assets/saddington/sb-new-4.png";
import sbNew5 from "@/assets/saddington/sb-new-5.png";
import sbNew6 from "@/assets/saddington/sb-new-6.png";
import sbOld1 from "@/assets/saddington/sb-old-1.png";
import sbOld2 from "@/assets/saddington/sb-old-2.png";
import sbOld3 from "@/assets/saddington/sb-old-3.png";
import sbSketch1 from "@/assets/saddington/sb-sketch-1.jpg";
import sbSketch2 from "@/assets/saddington/sb-sketch-2.jpg";
import sbHorizontalGallery from "@/assets/saddington/sb-horizontal-gallery.mp4";
import roseOffline from "@/assets/rose-studio/stream-offline.png";
import roseBanner from "@/assets/rose-studio/kick-banner.png";
import roseTiktok from "@/assets/rose-studio/starting-soon-tiktok.png";
import roseStartingSoon from "@/assets/rose-studio/starting-soon.mp4";
import roseStartingQr from "@/assets/rose-studio/starting-qr.mp4";
import rosePaused from "@/assets/rose-studio/stream-paused.mp4";
import roseStinger from "@/assets/rose-studio/stinger.mp4";
import hhgLanding from "@/assets/hitchhikers/landing-page.png";
import hhgAbout from "@/assets/hitchhikers/about-the-show.png";
import hhgCreatives from "@/assets/hitchhikers/creatives.png";
import hhgSubscribe from "@/assets/hitchhikers/newsletter-subscribe.png";
import hhgVenue from "@/assets/hitchhikers/venue.png";
import hhgFooter from "@/assets/hitchhikers/footer.png";
import hhgCtaV1 from "@/assets/hitchhikers/cta-v1.png";
import hhgCtaV2 from "@/assets/hitchhikers/cta-v2.png";
import hhgNewsletter from "@/assets/hitchhikers/newsletter-slide.png";
import hhgWireframe1 from "@/assets/hitchhikers/wireframe-1.png";
import hhgWireframe2 from "@/assets/hitchhikers/wireframe-2.png";
import hhgAnimatedAsset from "@/assets/hitchhikers/animated-asset.mov";
import hhgYellowSlate from "@/assets/hitchhikers/yellow-slate.mov";
import migraineDesktopFinal from "@/assets/migraine/desktop-final.png";
import migraineDesktopWireframe from "@/assets/migraine/desktop-wireframe.png";
import migraineMobileFinal from "@/assets/migraine/mobile-final.png";
import migraineMobileWireframe from "@/assets/migraine/mobile-wireframe.png";
import migraineBriefRationale from "@/assets/migraine/brief-rationale.png";
import skcDesktopHero from "@/assets/silver-king/desktop-hero.png";
import skcDesktopSanctuary from "@/assets/silver-king/desktop-sanctuary.png";
import skcDesktopMembers from "@/assets/silver-king/desktop-members.png";
import skcWebsiteFull from "@/assets/silver-king/website-1440.png";
import skcHoardingMockup from "@/assets/silver-king/hoarding-mockup.png";
import skcHoardingFlat from "@/assets/silver-king/hoarding-flat.png";
import skcCardMockup from "@/assets/silver-king/business-card-mockup.png";
import skcCardFront from "@/assets/silver-king/business-card-front.png";
import skcCardBack from "@/assets/silver-king/business-card-back.png";
import skcCapMockup from "@/assets/silver-king/cap-mockup.png";
import skcBrandLockup from "@/assets/silver-king/brand-lockup.png";
import skcTennisMockup from "@/assets/silver-king/tennis-court-mockup.png";
import skcSlideIdentity from "@/assets/silver-king/slide-identity-system.png";
import skcSlidePalette from "@/assets/silver-king/slide-colour-palette.png";
import skcSlideTypeHeadline from "@/assets/silver-king/slide-type-headline.png";
import skcSlideTypeBody from "@/assets/silver-king/slide-type-body.png";
import sauceCover from "@/assets/the-sauce/sauce-cover.jpg";
import sauceScript from "@/assets/the-sauce/sauce-script-story.jpg";
import sauceStoryboard1 from "@/assets/the-sauce/sauce-storyboard-1.jpg";
import sauceStoryboard2 from "@/assets/the-sauce/sauce-storyboard-2.jpg";
import sauceShotList from "@/assets/the-sauce/sauce-shot-list.jpg";
import sauceAudioList from "@/assets/the-sauce/sauce-audio-list.jpg";
import saucePreShooting from "@/assets/the-sauce/sauce-pre-shooting.jpg";
import sauceEquipment from "@/assets/the-sauce/sauce-equipment.jpg";
import sauceShootDay from "@/assets/the-sauce/sauce-shoot-day.jpg";
import sauceEditing from "@/assets/the-sauce/sauce-editing.jpg";
import sauceMoodboard from "@/assets/the-sauce/sauce-moodboard.jpg";
import sauceAudio from "@/assets/the-sauce/sauce-audio-ableton.jpg";

export interface CaseImage {
  src: string;
  caption: string;
  kind?: "image" | "video" | "youtube";
  badge?: string;
}

export interface CaseMetric {
  value: string;
  label: string;
}

/**
 * Standard case-study structure (client work + interview briefs):
 * 1 Hook & Snapshot · 2 Context & Problem · 3 Research & Discovery ·
 * 4 Process & Key Decisions · 5 Final Solution · 6 Impact & Reflection
 * Every field except the required copy is optional, so sections simply
 * hide until content is supplied.
 */
export interface CaseStudy {
  snapshot: {
    oneLiner: string;
    role: string;
    timeline: string;
    platform: string;
    team: string;
    results: CaseMetric[];
    hero: CaseImage[];
  };
  context: {
    why: string;
    problem: string;
    constraints?: string[];
    before?: CaseImage[];
  };
  research?: {
    intro?: string;
    insights: { title: string; body: string }[];
    visuals?: CaseImage[];
  };
  process: {
    decisions: { title: string; chose: string; because: string; tradeoff?: string }[];
    visuals?: CaseImage[];
  };
  solution: {
    choices: { choice: string; solves: string }[];
    visuals: CaseImage[];
    before?: CaseImage;
    after?: CaseImage;
  };
  impact: {
    metrics: CaseMetric[];
    qualitative?: string[];
    honest?: string;
    next?: string[];
  };
}

export const CASE_STUDIES: Record<string, CaseStudy> = {
  "anubis-fitness": {
    snapshot: {
      oneLiner:
        "Redesigned and rebuilt a Stanmore gym's website end to end, replacing a bare-bones template with a bespoke industrial identity and a rebuilt membership flow.",
      role: "Web & Digital Designer — design and front-end development",
      timeline: "January 2026 — October 2026",
      platform: "Responsive website · WordPress with custom HTML, CSS & React · Stripe",
      team: "Solo designer & front-end developer, reporting directly to the gym owner",
      results: [
        { value: "+30%", label: "Active memberships (100 → 140 of 150 initial cap within 2 months · Stripe & gym records)" },
        { value: "−20%", label: "Homepage bounce rate in month one post-relaunch (Google Analytics)" },
        { value: "100%", label: "Stripe-to-WordPress member ID sync restored after mapping fix" },
      ],
      hero: [{ src: anubisHifi1, caption: "Relaunch homepage — Strength in the Squad" }],
    },
    context: {
      why: "Anubis is an independent, community-first gym in Stanmore competing for local members against major chains. Its website is where prospective members judge the space and decide whether to join.",
      problem:
        "The old site had no personalised design — it was a generic template with no real photos of the gym and no online sign-up area, forcing people to walk in or call to get a membership. On top of that, a broken Stripe-to-WordPress connection meant members who did pay weren't showing up as active in member management.",
      constraints: [
        "Full creative control over design decisions, with final sign-off from the gym owner before publishing",
        "Built on WordPress, extended with custom HTML, CSS and React components",
        "Membership payments had to run reliably through Stripe and sync with WordPress member management",
      ],
      before: [
        { src: anubisOld1, caption: "Before — original template homepage" },
        { src: anubisOld2, caption: "Before — original inner page" },
        { src: anubisOld3, caption: "Before — original membership page" },
      ],
    },
    research: {
      intro:
        "I spoke with gym staff, the manager, and a friend working at Anubis, and ran a competitor design audit of local gyms in Stanmore.",
      insights: [
        {
          title: "Local chains looked standardised",
          body: "Auditing The Gym Group and PureGym in Stanmore showed a standardised, multi-site corporate look — effective for large national chains, but generic for a new independent gym trying to stand out.",
        },
        {
          title: "No real gym visuals or online sign-up",
          body: "Because the template had no real photography of the space and no sign-up flow, visitors couldn't see what the gym actually felt like or join without calling or walking in.",
        },
        {
          title: "Paid members weren't syncing in WordPress",
          body: "Inspecting Stripe alongside WordPress member management revealed that generated account member IDs weren't consistently carrying over, leaving paying members marked as inactive.",
        },
        {
          title: "Prospective members faced sign-up friction",
          body: "Talking with staff and members confirmed people wanted to check equipment, compare tiers, and join on mobile without calling reception — which also informs our next usability test around checkout drop-off.",
        },
      ],
    },
    process: {
      decisions: [
        {
          title: "Bespoke industrial identity with real photography",
          chose: "High-contrast colour, angular shape language, and real photography of the Stanmore gym.",
          because: "With full creative control (pending owner sign-off), I pushed away from the generic PureGym / The Gym Group template look so Anubis felt unmistakably independent.",
        },
        {
          title: "WordPress with custom React components",
          chose: "Keep WordPress as the CMS, build bespoke sections in custom HTML, CSS and React.",
          because: "It keeps day-to-day updates manageable while allowing a fully custom front end and interactive plan selector.",
        },
        {
          title: "Fix the Stripe ↔ WordPress member ID mapping",
          chose: "Audited Stripe payments against generated member IDs and fixed the hand-off into WordPress member management.",
          because: "Members were paying but showing up without an active membership; fixing the missing member ID carry-over ensured accounts updated normally from the following month.",
        },
      ],
      visuals: [
        { src: anubisSketch1, caption: "Early sketch — hero & key sections" },
        { src: anubisSketch2, caption: "Early sketch — stats & Plans carousel" },
      ],
    },
    solution: {
      choices: [
        {
          choice: "Full-bleed gym photography with a bold headline and single red CTA",
          solves: "Replaces the generic template with the real Stanmore space and gives visitors an immediate path to join online.",
        },
        {
          choice: "Ethos grid and 'Why Choose Us' stats",
          solves: "Highlights the gym's community-first character, equipment, and 140 active members (nearing its 150-member founding capacity) in scannable blocks.",
        },
        {
          choice: "Plans carousel wired into the repaired Stripe → WordPress flow",
          solves: "Lets visitors compare memberships and sign up online without calling or walking in, with reliable member ID syncing.",
        },
      ],
      visuals: [
        {
          src: anubisWalkthrough,
          caption: "Live site walkthrough — hero, plans carousel & signup flow",
          kind: "video",
          badge: "LIVE WALKTHROUGH",
        },
        { src: anubisEthos, caption: "Ethos grid — Arsenal, Squad, Momentum, Grind" },
        { src: anubisHifi3, caption: "Why choose us — headline stats" },
        { src: anubisHifi4, caption: "Plans — membership options" },
        { src: anubisMembership, caption: "Membership signup" },
      ],
      before: { src: anubisOld1, caption: "Before" },
      after: { src: anubisHifi1, caption: "After" },
    },
    impact: {
      metrics: [
        { value: "+30%", label: "Active memberships (100 → 140 of 150 cap in 2 months · Stripe & gym records)" },
        { value: "−20%", label: "Bounce rate in month one post-relaunch (Google Analytics)" },
        { value: "~30", label: "Social assets/month across Instagram, TikTok, Facebook & LinkedIn" },
      ],
      honest:
        "Remaining inner pages (coaches, classes, about) were paused while the gym owner finalised content direction.",
      next: [
        "Run moderated mobile usability tests with prospective members on the plan comparison and Stripe checkout flow.",
        "Build out the remaining inner pages (coaches, classes, and about) once the owner locks in content direction.",
      ],
    },
  },

  "saddington-baynes": {
    snapshot: {
      oneLiner:
        "Designed and built six Framer pages for a London healthcare and pharma creative production studio during its brand relaunch.",
      role: "Web & Digital Designer (Contract) — layout, navigation, component system & Framer build (3D/CGI assets supplied by studio)",
      timeline: "October 2025 — January 2026",
      platform: "Responsive website · Framer (desktop, tablet, mobile) · Figma",
      team: "Worked directly with the owner, project manager, and senior CGI/production team",
      results: [
        { value: "Live", label: "Launched on saddingtonbaynes.com across 6 responsive Framer pages" },
        { value: "Standard", label: "Horizontal project gallery adopted as the studio's new 3D/CGI showcase format" },
        { value: "6", label: "Reusable Framer template modules enabling the 6–7 person team to publish independently" },
      ],
      hero: [{ src: sbNew2, caption: "New homepage — Creative Production for Healthcare + Pharma" }],
    },
    context: {
      why: "Saddington Baynes had narrowed from five studios to two or three after financial challenges, and its healthcare and pharmaceutical content studio became the main driver of the business. The website had to reflect that sharper focus.",
      problem:
        "Brand presence was inconsistent across digital touchpoints, and there was no authoritative hub that clearly communicated the studio's healthcare and pharma expertise or generated new business.",
      constraints: [
        "A small team of 6–7, mostly early-career, so workflows had to be efficient",
        "Revitalise and make consistent — build on existing branding rather than a full rebrand",
        "Three responsive breakpoints using pre-designed template breakpoints",
        "Balance high-quality visuals with fast load times",
      ],
      before: [
        { src: sbOld1, caption: "Before — previous homepage" },
        { src: sbOld2, caption: "Before — previous inner page" },
        { src: sbOld3, caption: "Before — previous project page" },
      ],
    },
    research: {
      intro: "Discovery with the CEO and senior team turned business goals into a clear brief.",
      insights: [
        {
          title: "Specialism must land immediately",
          body: "The homepage needed to make visual impact and state the healthcare and pharma focus straight away.",
        },
        {
          title: "Users need to reach Works and Services fast",
          body: "Navigation was prioritised so visitors could quickly find the portfolio and service offering.",
        },
        {
          title: "The team and its AI toolkit are a differentiator",
          body: "A new About page was planned to build trust, introduce the team and highlight the studio's AI-assisted workflow.",
        },
      ],
    },
    process: {
      decisions: [
        {
          title: "Redefine the sitemap",
          chose: "Homepage, Works, Services, About (new), Blog (new) and Contact.",
          because: "Services stays strictly about offerings, About repositions the studio, and a blog creates a consistent content engine.",
        },
        {
          title: "Wireframe and prototype in Figma first",
          chose: "Mapped simplified user journeys in Figma before building in Framer.",
          because: "Aligned the small team on navigation and layout hierarchy early, keeping the Framer build focused.",
        },
        {
          title: "A horizontally scrolling project gallery",
          chose: "A horizontal gallery on case study pages instead of a long vertical stack.",
          because: "It shows 3D and CGI work at scale, and became the studio's new standard.",
        },
        {
          title: "Pre-designed template breakpoints",
          chose: "Use template breakpoints for desktop, tablet and mobile.",
          because: "It suited the small team's capacity.",
          tradeoff: "Less bespoke tablet layout work in exchange for speed and consistency.",
        },
      ],
      visuals: [
        { src: sbSketch1, caption: "Sketch — horizontal gallery column layout" },
        { src: sbSketch2, caption: "Sketch — 404 error page layout" },
      ],
    },
    solution: {
      choices: [
        {
          choice: "Visual-first homepage that states the specialism in the headline",
          solves: "Makes the healthcare and pharma focus unmistakable on first view.",
        },
        {
          choice: "A reusable library of six template modules and a layout system",
          solves: "Lets the small team extend pages consistently across web and marketing collateral.",
        },
        {
          choice: "Horizontal-scroll project gallery",
          solves: "Showcases 3D and CGI work at scale with less friction than long vertical pages.",
        },
      ],
      visuals: [
        {
          src: sbHorizontalGallery,
          caption: "Horizontal project gallery — live scroll interaction",
          kind: "video",
          badge: "LIVE INTERACTION",
        },
        { src: sbNew1, caption: "Project detail layout" },
        { src: sbNew4, caption: "Our Works page" },
        { src: sbNew5, caption: "Modular content blocks" },
        { src: sbNew6, caption: "Services overview" },
      ],
      before: { src: sbOld1, caption: "Before" },
      after: { src: sbNew2, caption: "After" },
    },
    impact: {
      metrics: [
        { value: "Live", label: "Relaunched saddingtonbaynes.com across desktop, tablet & mobile" },
        { value: "6", label: "Reusable Framer modules enabling the small team to publish new work" },
      ],
      qualitative: [
        "Authorship: I owned sitemap, layout, hierarchy, navigation, the 6-module Framer system, and build; the studio supplied the 3D/CGI hero visuals and client project imagery.",
        "The horizontal project gallery was adopted as the studio's ongoing standard for showcasing 3D and CGI work.",
      ],
      honest:
        "Copy was partly AI-assisted at the client's request. Design and Framer build were mine.",
      next: [
        "Rethink the structure of individual project pages to push for a fresher, more distinctive layout while staying on-brand for Saddington Baynes.",
      ],
    },
  },
  "rose-studio": {
    snapshot: {
      oneLiner:
        "Designed and animated a multi-platform live broadcast package for MixedByRosé, a London mixing and mastering engineer — turning a plain stream into a distinctive, high-retention visual identity in one week.",
      role: "Brand & Motion Designer — broadcast identity, static scenes & After Effects motion",
      timeline: "1 week (2026)",
      platform: "Live Broadcast · Kick & TikTok Live · After Effects, Photoshop & Illustrator",
      team: "Solo designer working directly with the client (MixedByRosé)",
      results: [
        { value: "1wk", label: "End-to-end delivery from visual direction to animated broadcast pack" },
        { value: "7", label: "Static & animated scenes across 16:9 widescreen and 9:16 vertical formats" },
        { value: "2", label: "Platform-tailored visual directions: purple/black for TikTok & red/black for Kick" },
      ],
      hero: [
        {
          src: rosePaused,
          caption: "Stream On Pause — animated studio headphones & monochrome console",
          kind: "video",
          badge: "MOTION · AE",
        },
      ],
    },
    context: {
      why: "MixedByRosé is a London-based mixing and mastering engineer who streams live studio sessions. In a crowded music-production streaming space, the channel needed an unmistakable visual presence the moment viewers clicked in.",
      problem:
        "The existing stream lacked personality and visual differentiation — generic holding screens and bare transitions made it easy for viewers to drop off before sessions started or during breaks.",
      constraints: [
        "1-week turnaround from concept to export-ready OBS / streaming files",
        "Had to work seamlessly across both 9:16 vertical streams (TikTok Live) and 16:9 desktop streams (Kick)",
        "Visual language needed to feel authentic to an audio engineering studio rather than generic gamer overlays",
      ],
    },
    research: {
      intro:
        "I audited live music-production and creator broadcasts to identify how top channels hold attention during pre-stream countdowns, mid-session pauses, and scene switches without feeling cluttered.",
      insights: [
        {
          title: "Audio-studio authenticity over gamer tropes",
          body: "Drawing on my own background as a music producer, I wove real mixing and mastering terminology (like 'WARNING: BROADCAST OVER -6 LUFS'), console photography, and studio headphones into the graphics so the stream spoke authentically to producers and engineers.",
        },
        {
          title: "Motion holds attention during dead air",
          body: "Static holding screens lose viewers fast — subtle continuous motion on Starting Soon, Pause, and Stinger transitions keeps the broadcast feeling live and intentional even between takes.",
        },
      ],
    },
    process: {
      decisions: [
        {
          title: "Producer-native visual language",
          chose: "Anchor the copy and micro-details in authentic mixing and mastering terminology (including 'WARNING: BROADCAST OVER -6 LUFS') paired with real studio hardware.",
          because: "As a producer myself, I wanted the broadcast to feel rooted in the mixing/mastering world rather than borrowing generic gaming templates.",
        },
        {
          title: "Platform-tailored visual evolution (TikTok → Kick)",
          chose: "Keep the bold purple-and-black kinetic system for TikTok Live, then evolve the direction to monochrome studio photography with red-and-black accents after revisions to expand onto Kick.",
          because: "Tailoring each palette to its platform gave TikTok vertical feeds high-energy thumb-stopping contrast while giving Kick streams a grittier, studio-first identity.",
        },
        {
          title: "3D headphone stinger & rotating pause loop",
          chose: "Build a custom headphone wipe stinger transition and a looping animated Stream On Pause screen in After Effects.",
          because: "Scene switches feel like a cohesive TV-grade broadcast rather than abrupt OBS cuts.",
        },
        {
          title: "Dual-aspect system (9:16 & 16:9)",
          chose: "Adapt the Starting Soon kinetic ticker and QR-code hand-off across both vertical TikTok Live (9:16) and widescreen (16:9) ratios.",
          because: "Lets MixedByRosé broadcast across both TikTok Live and Kick without rebuilding layouts per stream.",
        },
      ],
      visuals: [
        { src: roseBanner, caption: "Kick channel banner — Live Every Thursday" },
        { src: roseOffline, caption: "Stream Offline — studio console & geometric monogram" },
      ],
    },
    solution: {
      choices: [
        {
          choice: "Kinetic 'Starting Soon' & QR-code transition loops",
          solves: "Captures viewer attention during pre-stream countdowns and funnels mobile/TikTok audiences directly to socials and links.",
        },
        {
          choice: "Animated 'Stream On Pause' & headphone stinger transition",
          solves: "Eliminates dead-air drop-off during studio breaks and makes every scene switch feel intentional and on-brand.",
        },
        {
          choice: "Unified Kick & TikTok Live static + motion kit",
          solves: "Gives MixedByRosé a plug-and-play broadcast identity — purple & black for TikTok Live, red & black for Kick — ready for weekly Thursday streams.",
        },
      ],
      visuals: [
        {
          src: roseStartingSoon,
          caption: "Starting Soon — 16:9 kinetic broadcast loop",
          kind: "video",
          badge: "MOTION · AE",
        },
        {
          src: roseStinger,
          caption: "Stinger transition — studio headphone wipe",
          kind: "video",
          badge: "STINGER · AE",
        },
        {
          src: roseStartingQr,
          caption: "TikTok Live (9:16) — Starting Soon to QR code animation",
          kind: "video",
          badge: "9:16 · TIKTOK",
        },
        { src: roseTiktok, caption: "TikTok Live — static Starting Soon layout" },
        { src: roseOffline, caption: "Channel offline holding screen" },
      ],
    },
    impact: {
      metrics: [
        { value: "1wk", label: "Full static & animated broadcast package delivered in AE, PS & AI" },
        { value: "7", label: "Export-ready OBS & TikTok Live scenes shipped to the client" },
      ],
      qualitative: [
        "Gave MixedByRosé a distinct, studio-authentic broadcast identity built specifically for a London mixing and mastering engineer.",
        "Delivered modular After Effects templates and lightweight exports ready for immediate weekly Thursday streams.",
      ],
      next: [
        "Add live audio-reactive spectrum overlays and custom lower-third track-credit cards for guest artists.",
      ],
    },
  },
  "hitchhikers-guide": {
    snapshot: {
      oneLiner:
        "Designed an interactive desktop homepage prototype for The Hitchhiker's Guide to the Galaxy West End production at Riverside Studios — pairing weathered yellow retro-hardware and green phosphor CRT visuals with clear ticket booking and newsletter conversion paths.",
      role: "UI/UX & Motion Designer — research, paper sketching, UI design, asset composition & motion",
      timeline: "9 days",
      platform: "Desktop Web prototype · Figma, Adobe Photoshop & After Effects",
      team: "Solo concept project",
      results: [
        { value: "9d", label: "End-to-end concept: paper wireframes, Figma prototype, Photoshop & AE motion" },
        { value: "2", label: "Core conversion paths designed: primary 'Book Now' CTA & Guide newsletter" },
        { value: "2", label: "Custom After Effects motion loops built to animate the retro-hardware UI" },
      ],
      hero: [
        {
          src: hhgLanding,
          caption: "Homepage hero — Book Now CTA & date display",
        },
      ],
    },
    context: {
      why: "This concept brief explored designing a desktop homepage for a West End stage run of The Hitchhiker's Guide to the Galaxy — introducing the show in a way that feels eccentric, immersive, and true to its sci-fi world.",
      problem:
        "The brief simulated an early kickoff: only limited, non-final assets (a low-fidelity wireframe, draft copy, and raw imagery) were supplied, yet the homepage still needed to drive two clear actions — ticket bookings ('Book Now') and newsletter sign-ups.",
      constraints: [
        "Concept project — not commercially commissioned or shipped",
        "9-day sprint covering paper sketches, desktop Figma prototype, and custom motion",
        "Limited, non-final briefing-stage assets requiring creative repurposing and art direction",
      ],
    },
    research: {
      intro:
        "I researched the tone and world of The Hitchhiker's Guide to the Galaxy alongside classic space-opera visual language, while auditing every supplied asset in the brief pack.",
      insights: [
        {
          title: "Retro space-opera hardware cues",
          body: "Because the story unfolds across space, I drew visual inspiration from classic sci-fi universes like Star Wars and Star Trek — where weathered yellow retro-hardware panels and green phosphor CRT displays immediately signal tactile, lived-in escapism.",
        },
        {
          title: "Repurposing limited briefing assets on-brand",
          body: "Rather than discarding the provided files, I chose to repurpose every image given in the brief using Photoshop so the page stayed tightly aligned with the Hitchhiker's brand and demonstrated how to get maximum mileage from limited resources.",
        },
      ],
    },
    process: {
      decisions: [
        {
          title: "Paper layouts before high-fidelity UI",
          chose: "Sketch page layouts and component ideas on paper before moving into Figma and Photoshop.",
          because: "Working on paper let me explore hierarchy, framing, and pacing rapidly before investing time in textured hardware components.",
        },
        {
          title: "Affirmative 'Book Now' CTA over passive dates",
          chose: "Evolve CTA Version 1 (show dates + LED indicator) into CTA Version 2 featuring affirmative 'TICKETS FROM £42 / BOOK NOW' copy paired with a tactile red PUSH button.",
          because: "Direct, action-oriented wording like 'Book Now' is far more likely to prompt users to click and book tickets than displaying the run dates alone.",
        },
        {
          title: "Slide-through handheld newsletter widget",
          chose: "Animate the yellow handheld Guide newsletter unit so it transitions to the next state after a few seconds.",
          because: "During prototype testing, the timed transition made the device feel as though it were physically sliding into the page from outside the viewport borders — turning a standard sign-up prompt into an in-world moment.",
        },
        {
          title: "Bespoke motion assets in After Effects",
          chose: "Produce animated video components in After Effects alongside the static Photoshop hardware frames.",
          because: "Motion reinforced the living-terminal feel of the retro-hardware UI and elevated the prototype beyond flat static screens.",
        },
      ],
      visuals: [
        { src: hhgWireframe1, caption: "Paper wireframe (1/2) — hero & About" },
        { src: hhgWireframe2, caption: "Paper wireframe (2/2) — cast & venue" },
        { src: hhgCtaV1, caption: "CTA v1 — date-only retro LCD" },
        { src: hhgCtaV2, caption: "CTA v2 — 'Book Now' + red PUSH" },
        { src: hhgNewsletter, caption: "Slide-through handheld Guide unit" },
        { src: hhgAnimatedAsset, caption: "AE motion — animated template", kind: "video" },
        { src: hhgYellowSlate, caption: "AE motion — yellow slate loop", kind: "video" },
      ],
    },
    solution: {
      choices: [
        {
          choice: "Weathered yellow retro-hardware & green phosphor CRT UI system",
          solves: "Establishes an unmistakable, eccentric sci-fi world immediately on load using repurposed briefing-stage assets.",
        },
        {
          choice: "Action-led 'Book Now' CTA with tactile PUSH state",
          solves: "Prioritises the brief's primary ticket-booking goal with clear pricing and affirmative action copy.",
        },
        {
          choice: "Timed slide-through handheld Guide newsletter unit",
          solves: "Captures the secondary newsletter sign-up goal while rewarding attention with playful, in-world motion.",
        },
      ],
      before: { src: hhgCtaV1, caption: "CTA v1 — passive dates" },
      after: { src: hhgCtaV2, caption: "CTA v2 — 'Book Now' + PUSH" },
      visuals: [
        { src: hhgAbout, caption: "About The Show — monitor frame" },
        { src: hhgCreatives, caption: "Cast & Creative — portraits & badges" },
        { src: hhgSubscribe, caption: "Subscribe — CRT terminal form" },
        { src: hhgVenue, caption: "Venue — Riverside Studios map" },
        { src: hhgFooter, caption: "Footer — handheld Guide unit" },
      ],
    },
    impact: {
      metrics: [
        { value: "9d", label: "Paper wireframes, Figma prototype, Photoshop assets & 2 AE loops" },
        { value: "2", label: "Primary conversion goals balanced: 'Book Now' ticketing & Guide newsletter" },
      ],
      qualitative: [
        "Starting with paper layout sketches made hierarchy and component pacing faster to validate before investing in textured Photoshop hardware.",
        "Reframing the passive date strip into an affirmative 'Book Now' CTA with a tactile PUSH state clarified the primary conversion path.",
      ],
      honest:
        "Concept project built from a creative brief — not commercially commissioned or shipped.",
    },
  },
  "this-is-migraine": {
    snapshot: {
      oneLiner:
        "Designed a responsive UK public-awareness campaign landing page (Desktop 1440px & Mobile 390px) for the fictional Northline Health Foundation — completed in 2–3 hours in Figma to reframe migraine beyond 'just a headache'.",
      role: "UI/UX Designer — brief analysis, art direction, responsive UI & accessibility",
      timeline: "2–3 hours (timed concept sprint)",
      platform: "Responsive Web · Desktop (1440px) & Mobile (390px) · Figma",
      team: "Solo concept project",
      results: [
        { value: "2–3h", label: "Timed sprint covering Desktop 1440px, Mobile 390px & written rationale" },
        { value: "AAA", label: "7.9:1 to 17.2:1 contrast across the low-glare navy & blue palette" },
        { value: "2", label: "Responsive breakpoints (1440px desktop & 390px mobile) designed in Figma" },
      ],
      hero: [
        {
          src: migraineDesktopFinal,
          caption: "Final Desktop (1440px) — THIS IS MIGRAINE.",
        },
      ],
    },
    context: {
      why: "Migraine affects 1 in 7 people in the UK (~10 million), yet is routinely minimised as 'just a headache'. Based on a fictional RFP for Northline Health Foundation, this concept explores an educational, unbranded UK awareness campaign moving audiences from recognition to understanding and action.",
      problem:
        "The starter wireframes provided content structure only, leaving visual tone, storytelling, and responsive hierarchy open. The challenge was conveying unseen symptoms — sensory overload, aura, brain fog, and recovery — without harsh glare, flashing effects, or cold clinical imagery that could alienate or trigger light-sensitive visitors.",
      constraints: [
        "Concept project (fictional organisation: Northline Health Foundation) — not commercially shipped",
        "Strict 2–3 hour time limit covering Desktop (1440px), Mobile (390px), and creative rationale",
        "Educational and unbranded — no treatment promotion, unverified medical claims, or flashing/strobing effects",
        "Exact preservation of the 90% Migraine Trust research claim (n=594) and WCAG AA+ readability",
      ],
      before: [
        { src: migraineDesktopWireframe, caption: "Starter wireframe — Desktop (1440px)" },
        { src: migraineMobileWireframe, caption: "Starter wireframe — Mobile (390px)" },
      ],
    },
    research: {
      intro:
        "I broke down the 6-slide RFP using a 5-colour word-extraction system in Figma — mapping deliverables, medical data, audience inclusion, emotional tone, and UX hierarchy before designing.",
      insights: [
        {
          title: "90% don't feel believed",
          body: "The Migraine Trust ('Unbelievable', n=594) found 90% of surveyed people with migraine don't feel believed about the severity of their condition — making empathy and accurate data attribution central to the page.",
        },
        {
          title: "Dual audience, inclusive representation",
          body: "The campaign needed to validate working-age adults living with migraine while educating friends, family, colleagues, and employers — representing diverse genders and backgrounds.",
        },
        {
          title: "Scan first → explore deeper → take action",
          body: "Framing the layout around Recognition, Understanding, and Action ensured visitors could grasp the scale immediately before exploring the unseen impact.",
        },
      ],
      visuals: [
        { src: migraineBriefRationale, caption: "5-colour brief extraction & creative rationale" },
      ],
    },
    process: {
      decisions: [
        {
          title: "Calm navy-to-blue gradient for photophobia",
          chose: "Deep navy and soft blue gradients paired with crisp white typography, tuned for WCAG AA contrast.",
          because: "Cool, low-glare blues reduce visual strain for light-sensitive visitors and soften health anxiety while maintaining clinical trust.",
        },
        {
          title: "Circular '1 in 7' hero composition",
          chose: "A 7-portrait circular layout framing one central optical-refraction portrait of aura and sensory distortion.",
          because: "Visually echoes the '1 in 7 UK people' statistic at a glance across diverse genders and backgrounds rather than relying on copy alone.",
        },
        {
          title: "Single-tier primary CTA hierarchy",
          chose: "Reserve solid white pill buttons strictly for primary CTAs ('Discover the impact →', 'Understand Migraine →'), keeping nav links and secondary actions underlined.",
          because: "Removes visual competition so scanning or fatigued users immediately spot the primary next step.",
        },
        {
          title: "9-of-10 silhouette graphic for data integrity",
          chose: "Custom 9-out-of-10 alternating male/female silhouette graphic over a clinical consultation photo, reflowing into a 2×5 grid on mobile.",
          because: "Makes the 90% survey finding immediately human and scannable while preserving exact wording, sample size (n=594), and Migraine Trust attribution.",
          tradeoff: "Executed within the 2–3 hour window using curated stock photography in Figma rather than bespoke shoots or an interactive prototype.",
        },
      ],
    },
    solution: {
      choices: [
        {
          choice: "7-portrait '1 in 7' optical-refraction hero",
          solves: "Turns the headline UK prevalence stat into an immediate visual hook while conveying internal sensory distortion.",
        },
        {
          choice: "Bottom-up blue gradient fade on symptom cards",
          solves: "Unifies stock photography for Sensory overload, Brain fog, and Exhaustion & recovery into a calm, legible three-column story.",
        },
        {
          choice: "Responsive 390px translation",
          solves: "Collapses navigation to a burger menu, stacks symptom cards vertically, and reflows the 10-person silhouette banner into a compact 2×5 grid.",
        },
      ],
      before: { src: migraineDesktopWireframe, caption: "Before — starter wireframe (1440px)" },
      after: { src: migraineDesktopFinal, caption: "After — final design (1440px)" },
      visuals: [
        { src: migraineMobileFinal, caption: "Final Mobile (390px) — stacked cards & 2×5 grid" },
      ],
    },
    impact: {
      metrics: [
        { value: "17.2:1", label: "Peak contrast ratio on Deep Navy (#0B1A33) with white body text (WCAG AAA)" },
        { value: "2–3h", label: "Delivered Desktop 1440px, Mobile 390px & 5-colour brief rationale" },
      ],
      qualitative: [
        "Demonstrated rapid brief deconstruction, accessible visual pacing for photophobia, and clean desktop-to-mobile responsive adaptation under a tight 3-hour constraint.",
      ],
      honest:
        "Concept project created from a fictional public-health RFP (Northline Health Foundation) — not commercially commissioned or shipped.",
    },
  },
  "silver-king-club": {
    snapshot: {
      oneLiner:
        "Created a standalone Bahamian beach club & marina sub-brand from scratch — delivering a primary logo system, 1440px desktop landing page, 8' × 4' site hoarding, embossed business cards, and embroidered cap within 5 days.",
      role: "Brand & Digital Designer — brand identity, web UI, print & merch collateral",
      timeline: "5 days",
      platform: "Brand Identity, Web (1440px), Print & Merch · Figma, Illustrator & Photoshop",
      team: "Solo concept project",
      results: [
        { value: "5d", label: "Delivered complete identity system & 4 production-scale applications" },
        { value: "4", label: "Touchpoints across distinct scales: 1440px web, 8' × 4' hoarding, 3.5\" × 2\" cards & cap" },
        { value: "1", label: "Cohesive coastal palette, serif type system & custom tarpon crest" },
      ],
      hero: [
        {
          src: skcDesktopHero,
          caption: "Landing page hero — Explore Silver King",
        },
      ],
    },
    context: {
      why: "This concept brief explored creating a standalone Beach Club & Marina sub-brand for a 15.65-acre waterfront peninsula in the Bahamas — an old-money boating community renowned for tarpon fishing, barrier-island beaches, and an understated attitude toward wealth.",
      problem:
        "The sub-brand had to sit comfortably beside a five-star residential resort without borrowing its marks, while proving craft and judgment across vastly different scales — from a 1440px scrollable web experience down to a 3.5\" × 2\" business card and up to an 8' × 4' construction site hoarding.",
      constraints: [
        "Concept project — not commercially commissioned or shipped",
        "5-day sprint covering brand identity, process rationale, and four real-world applications",
        "Production-plausible dimensions across print and digital (1440px web, 8' × 4' hoarding, US 3.5\" × 2\" card)",
        "Coastal, comfortable, and old-money premium tone — never loud or generic resort luxury",
      ],
    },
    research: {
      intro:
        "I started with a colour-coded deconstruction of the brief — isolating emotive language, physical locations, target demographics, and deliverables — to build a strategic mood board rooted in Bahamian heritage and understated coastal wealth.",
      insights: [
        {
          title: "Environment-driven coastal palette",
          body: "Extracting colour directly from Bahamian coastal photography yielded Heritage Green (#1F3F27), Crisp Canvas (#F2F1EF), Weathered Mahogany (#542E29), and Flats Sage (#53795D) — grounding the brand in place rather than cliché resort palettes.",
        },
        {
          title: "Tarpon heritage as the unifying emblem",
          body: "Because the peninsula is famed for tarpon fishing ('the silver king'), centring the identity around a bespoke marine crest gave the club an authentic local story that scales into patterns and environmental graphics.",
        },
        {
          title: "Scale-appropriate restraint",
          body: "Members value quiet comfort over flashiness — meaning every touchpoint needed tailored judgment for its medium rather than repeating an oversized logo across every surface.",
        },
      ],
      visuals: [
        { src: skcSlidePalette, caption: "Coastal colour palette & rationale" },
      ],
    },
    process: {
      decisions: [
        {
          title: "From marine sketches to a custom tarpon vector",
          chose: "Adapt the fluid, dynamic line work of preliminary marine-life and koi fish sketches into the final circular tarpon crest.",
          because: "Starting with hand-drawn studies gave the emblem organic movement and craft before refining the final vector in Illustrator.",
        },
        {
          title: "Timeless serif pairing ('The Seasons' & 'Libre Baskerville')",
          chose: "Pair open-source typefaces 'The Seasons' for editorial display headlines with 'Libre Baskerville' for body copy.",
          because: "Delivers a refined, multi-generational hospitality voice that stays crisp across both digital screens and small-scale print.",
        },
        {
          title: "Stacked typography 'wall of privacy' on the 8' × 4' hoarding",
          chose: "Alternate deep green brand panels with stacked tonal 'SILVERKING' typography and a repeating tarpon motif across the construction fence.",
          because: "An 8' × 4' hoarding is experienced at architectural scale — stacking the wordmark creates a literal, dignified wall of privacy around the site.",
        },
        {
          title: "Tactile print craft & restrained old-money swag",
          chose: "Give the US 3.5\" × 2\" business cards a localized island-flower embossed texture on the front and a subtle tarpon pattern on the back, while applying only the clean primary lockup to a classic forest-green cap.",
          because: "Referencing old-money fashion from the mood board meant letting tactile texture elevate the stationery while exercising deliberate restraint on apparel.",
        },
      ],
      visuals: [
        { src: skcSlideIdentity, caption: "Identity system — wordmark, crest & pattern" },
        { src: skcSlideTypeHeadline, caption: "Headline type — The Seasons Bold" },
        { src: skcSlideTypeBody, caption: "Body type — Libre Baskerville Medium" },
        { src: skcBrandLockup, caption: "Primary wordmark & tarpon crest" },
        { src: skcHoardingFlat, caption: "8' × 4' site hoarding artwork" },
        { src: skcCardFront, caption: "Business card front — embossed texture" },
        { src: skcCardBack, caption: "Business card back — tarpon pattern" },
      ],
    },
    solution: {
      choices: [
        {
          choice: "World-building 1440px desktop landing page",
          solves: "Mapped on a notepad before Figma, introducing branded facilities — The Marina, Courtside Leisure, and Private Beach Club — alongside member stories and a membership inquiry bar.",
        },
        {
          choice: "Cohesive system across four distinct scales",
          solves: "Translates one consistent palette, typeface pairing, and tarpon motif seamlessly across desktop web, 8' × 4' site fencing, 3.5\" × 2\" stationery, and embroidered headwear.",
        },
        {
          choice: "Environmental brand world-building",
          solves: "Demonstrates how the circular tarpon crest extends beyond digital screens into physical club amenities such as the branded courtside tennis facility.",
        },
      ],
      visuals: [
        { src: skcDesktopSanctuary, caption: "Landing page — Sanctuary & facilities" },
        { src: skcDesktopMembers, caption: "Landing page — Member testimonials" },
        { src: skcWebsiteFull, caption: "Full desktop landing page (1440px)" },
        { src: skcHoardingMockup, caption: "Site hoarding mockup (8' × 4')" },
        { src: skcCardMockup, caption: "Business card mockup (3.5\" × 2\")" },
        { src: skcCapMockup, caption: "Swag — embroidered clubhouse cap" },
        { src: skcTennisMockup, caption: "Courtside Leisure — tarpon tennis court" },
      ],
    },
    impact: {
      metrics: [
        { value: "5d", label: "Full brand system & 4 real-world applications delivered in Figma, Illustrator & Photoshop" },
        { value: "4", label: "Scales unified under one mark: desktop web, architectural hoarding, stationery & headwear" },
      ],
      qualitative: [
        "Demonstrated end-to-end brand systems thinking — adapting the same visual language cleanly from 3.5\" × 2\" tactile print to 8' × 4' architectural signage and 1440px digital UI.",
      ],
      honest:
        "Concept brand & digital project created from a hospitality design brief — not commercially commissioned or shipped.",
    },
  },
  "the-sauce": {
    snapshot: {
      oneLiner:
        "Wrote, directed, filmed, edited, and scored a humorous 1-minute promotional short film and 22-page production report for my MSc Digital Design & Branding (Digital Media Technologies) at Brunel University London.",
      role: "Writer, Director, Cinematographer, Editor & Sound Designer",
      timeline: "Nov 2024 — Jan 2025 (MSc Digital Media Technologies)",
      platform: "Short Film (Sony PXW-FS7 · S-Log3) · Premiere Pro · Ableton Live 12 Lite · 22-page Report",
      team: "Solo creative lead with Ali (camera/lighting support) & Katy (lead actor)",
      results: [
        { value: "Merit", label: "Contributed toward MSc Digital Design & Branding at Brunel University London" },
        { value: "22p", label: "Interactive editorial report covering script, storyboards, shoot & evaluation" },
        { value: "100%", label: "End-to-end workflow: script, cinematography, S-Log3 grade & original score" },
      ],
      hero: [
        {
          src: sauceCover,
          caption: "The Sauce — Written Report cover",
        },
      ],
    },
    context: {
      why: "As part of the Digital Media Technologies module (DX5604) on my MSc in Digital Design & Branding at Brunel University London, I was tasked with conceiving and producing a 40–60 second promotional advert supported by a comprehensive interactive PDF report and portfolio showcase.",
      problem:
        "Rather than making a conventional product ad, I wanted to test every stage of a real digital media pipeline — scriptwriting, storyboarding, shot planning, manual cinema camera operation, S-Log3 colour grading, and original audio composition — inside a tight academic schedule with a two-person crew and a domestic location.",
      constraints: [
        "Strict 40–60 second runtime requiring a complete comedic setup, payoff, and disclaimer",
        "Small indie crew (two friends assisting on camera/lighting and performance) in a home setting",
        "Required full documentation of pre-production, production, post-production, and critical evaluation",
      ],
    },
    research: {
      intro:
        "I studied classic absurd, transformation-driven commercials like Old Spice and Doritos to understand how exaggerated pacing and visual contrast make short-form stories memorable, then built a mood board and ran hands-on camera practice shoots.",
      insights: [
        {
          title: "Relatable struggle → absurd payoff",
          body: "Opening with mundane, exaggerated low-energy moments (cereal without milk, collapsing after one push-up) creates immediate comedic contrast when 'the sauce' triggers an over-the-top transformation.",
        },
        {
          title: "Practice shoots de-risk set day",
          body: "Running test shoots with the Sony PXW-FS7, lenses, and lighting ahead of shoot day eliminated technical guesswork and kept our small crew agile on set.",
        },
        {
          title: "Colour and tempo carry the narrative",
          body: "Pairing cool, desaturated visuals early on with warm, saturated tones and a fast-paced custom score turns a simple 1-minute gag into a cohesive visual arc.",
        },
      ],
      visuals: [
        { src: sauceMoodboard, caption: "Visual mood board — tone & references" },
        { src: sauceScript, caption: "Script concept & visual inspiration" },
      ],
    },
    process: {
      decisions: [
        {
          title: "Hand-drawn storyboards, shot list & audio sheet",
          chose: "Map every frame on paper storyboards alongside a structured shot list and 22-cue audio list before rolling camera.",
          because: "Locking framing, camera angles, and voiceover/Foley cues early meant shoot day stayed focused and every cut had a clear purpose in the edit.",
        },
        {
          title: "Cinema camera (Sony PXW-FS7) in S-Log3",
          chose: "Shoot in S-Log3 on a Sony PXW-FS7 paired with SmallRig RC120B, Aputure MC lighting, and an external field monitor.",
          because: "Capturing flat S-Log3 footage preserved maximum dynamic range so the dramatic shift from dull morning gloom to vibrant energy could be sculpted cleanly in Lumetri Color.",
        },
        {
          title: "Controlled home location",
          chose: "Film across familiar living room and kitchen spaces rather than renting an external studio.",
          because: "Matched the everyday domestic premise of Sarah's morning routine while giving complete control over lighting rigs and timing.",
        },
        {
          title: "Custom soundtrack in Ableton Live 12 Lite",
          chose: "Layer, arrange, compress, EQ, and mix an original fast-paced track and drum-loop progression in Ableton Live instead of using a generic stock track.",
          because: "Tailoring the tempo and dynamics directly to the jump cuts elevated the comedic timing without overpowering the voiceover.",
        },
      ],
      visuals: [
        { src: sauceStoryboard1, caption: "Hand-drawn storyboard (1/2)" },
        { src: sauceStoryboard2, caption: "Hand-drawn storyboard (2/2)" },
        { src: sauceShotList, caption: "Production shot list" },
        { src: sauceAudioList, caption: "22-cue audio & sound list" },
        { src: sauceEquipment, caption: "Sony PXW-FS7 & lighting kit" },
        { src: saucePreShooting, caption: "Pre-shooting framing & test setup" },
      ],
    },
    solution: {
      choices: [
        {
          choice: "Cool-to-warm S-Log3 colour arc in Premiere Pro",
          solves: "Visually communicates Sarah's transformation from muted, low-energy morning hues to vibrant, high-energy warmth the moment she tries The Sauce.",
        },
        {
          choice: "Original Ableton Live 12 Lite score & voiceover mix",
          solves: "Drives the comedic montage with crisp compression, reverb, and dynamic drum-loop variation synced to the edit.",
        },
        {
          choice: "22-page bold orange editorial report",
          solves: "Documents the entire creative and technical workflow — script, storyboards, set photography, grading, audio, and critical evaluation — as a cohesive brand artefact.",
        },
      ],
      visuals: [
        { src: "https://www.youtube.com/embed/RmuazlDAbgQ?rel=0", caption: "The Sauce — final 1-minute promotional film", kind: "youtube" },
        { src: sauceShootDay, caption: "Shoot day — hero prop & set stills" },
        { src: sauceEditing, caption: "Premiere Pro — S-Log3 colour grade" },
        { src: sauceAudio, caption: "Ableton Live 12 Lite — score & mix" },
      ],
    },
    impact: {
      metrics: [
        { value: "Merit", label: "Part of MSc Digital Design & Branding at Brunel University London" },
        { value: "22p", label: "Full pre-to-post production report & critical evaluation delivered" },
      ],
      qualitative: [
        "Demonstrated full-stack creative production: writing, directing, operating a Sony PXW-FS7, S-Log3 grading in Premiere Pro, and scoring in Ableton Live.",
        "What I'd improve next: layer more bespoke Foley sound effects for physical actions and expand Sarah's character arc with an extra visual beat.",
      ],
      honest:
        "Academic MSc project completed for Brunel University London (Digital Media Technologies, January 2025). Watch the final 1-minute film above alongside the full 22-page production report spreads.",
    },
  },
};
